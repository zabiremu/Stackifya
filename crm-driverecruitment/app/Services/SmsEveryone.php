<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SmsEveryone
{
    private string $base;
    private string $user;
    private string $pass;
    private string $from;

    public function __construct()
    {
        $cfg       = config('services.smseveryone');
        $this->base = rtrim((string)($cfg['base'] ?? ''), '/');
        $this->user = (string)($cfg['user'] ?? '');
        $this->pass = (string)($cfg['pass'] ?? '');
        $this->from = (string)($cfg['from'] ?? '2310');
    }

    /**
     * Convert common NZ formats to SMS Everyone’s required format:
     * - Strip all non-digits
     * - Ensure it starts with country code (64) and has NO leading "+"
     *   Examples:
     *     "02102307544"  -> "642102307544"
     *     "+642102307544"-> "642102307544"
     */
    public static function toMsisdn(string $raw): string
    {
        $d = preg_replace('/\D+/', '', $raw ?? '');
        if (!$d) return $d;

        // +64… or 64… -> 64…
        if (str_starts_with($raw, '+')) {
            return ltrim($d, '0'); // already has 64 prefix after stripping
        }

        // 0… (NZ local) -> 64…
        if (str_starts_with($d, '0')) {
            return '64'.ltrim($d, '0');
        }

        // otherwise return as-is (assume already 64… or other intl)
        return $d;
    }

    /**
     * Send 1..N messages as a single campaign (their recommended pattern).
     * Returns the JSON response from provider.
     *
     * Body spec (per docs):
     * {
     *   "Message": "Hello",
     *   "Originator": "2310",
     *   "Destinations": ["6421...", "..."],
     *   "Action": "create"
     * }
     */
    public function sendCampaign(array $destinations, string $message, ?string $originator = null): array
    {
        $msisdns = array_values(array_filter(array_map([self::class, 'toMsisdn'], $destinations)));

        $payload = [
            'Message'      => $message,
            'Originator'   => $originator ?: $this->from,
            'Destinations' => $msisdns,
            'Action'       => 'create',
        ];

        try {
            $res = Http::withBasicAuth($this->user, $this->pass)
                ->asJson()
                ->post($this->base.'/campaign', $payload);

            $json = json_decode($res->body(), true);

            if (!$res->successful()) {
                Log::warning('SMS Everyone non-200', [
                    'status' => $res->status(),
                    'resp'   => $json ?: $res->body(),
                ]);
            }
            return is_array($json) ? $json : ['raw' => $res->body(), 'status' => $res->status()];
        } catch (\Throwable $e) {
            Log::error('SMS Everyone exception', ['error' => $e->getMessage()]);
            return ['error' => $e->getMessage()];
        }
    }

    /** Optional helpers you might want later */
    public function deliveryStatus(int|string $campaignId, ?string $destination = null): array
    {
        $payload = ['CampaignId' => (int) $campaignId];
        if ($destination) $payload['Destination'] = self::toMsisdn($destination);

        $res = Http::withBasicAuth($this->user, $this->pass)
            ->asJson()
            ->post($this->base.'/DRStatus', $payload);

        return json_decode($res->body(), true) ?: ['raw' => $res->body(), 'status' => $res->status()];
    }

    public function credits(): array
    {
        $res = Http::withBasicAuth($this->user, $this->pass)
            ->asJson()
            ->post($this->base.'/RetrieveUserSettings', (object)[]);

        return json_decode($res->body(), true) ?: ['raw' => $res->body(), 'status' => $res->status()];
    }
}
