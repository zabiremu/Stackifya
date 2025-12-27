<?php
namespace App\Services;

use Illuminate\Support\Facades\Http;

class TradeMeClient
{
    public function __construct(
        private string $key = '',
        private string $secret = '',
        private string $apiBase = '',
    ) {
        $cfg = config('services.trademe');
        $this->key     = $this->key    ?: (string) $cfg['key'];
        $this->secret  = $this->secret ?: (string) $cfg['secret'];
        $this->apiBase = $this->apiBase?: (string) $cfg['api'];
    }

    /** Build OAuth header from key=>val (values must be unquoted raw strings) */
    private static function buildHeader(array $params): string
    {
        $pairs = [];
        foreach ($params as $k => $v) {
            $pairs[] = rawurlencode($k).'="'.rawurlencode((string)$v).'"';
        }
        return 'OAuth '.implode(', ', $pairs);
    }

    /** -------------------- OAuth 1.0a steps -------------------- */
    public function getRequestToken(string $callback, array $scopes): array
    {
        $auth = [
            'oauth_callback'         => $callback,
            'oauth_consumer_key'     => $this->key,
            'oauth_signature_method' => 'PLAINTEXT',
            'oauth_signature'        => rawurlencode($this->secret).'&', // consumer_secret&
        ];
        $header = self::buildHeader($auth);

        $r = Http::withHeaders(['Authorization'=>$header])
            ->asForm()
            ->post($this->apiBase.'/Oauth/RequestToken', [
                'scope' => implode(',', $scopes),
            ]);

        parse_str((string)$r->body(), $out);
        return $out;
    }

    public function getAccessToken(string $oauthToken, string $oauthVerifier, string $tokenSecret): array
    {
        $auth = [
            'oauth_verifier'         => $oauthVerifier,
            'oauth_consumer_key'     => $this->key,
            'oauth_token'            => $oauthToken,
            'oauth_signature_method' => 'PLAINTEXT',
            'oauth_signature'        => rawurlencode($this->secret).'&'.rawurlencode($tokenSecret),
        ];
        $header = self::buildHeader($auth);

        $r = Http::withHeaders(['Authorization'=>$header])
            ->post($this->apiBase.'/Oauth/AccessToken');

        parse_str((string)$r->body(), $out);
        return $out;
    }

    /** -------------------- Signed user requests -------------------- */

    /** Signed GET using user token/secret */
    public function userGet(string $path, string $token, string $tokenSecret)
    {
        $auth = [
            'oauth_consumer_key'     => $this->key,
            'oauth_token'            => $token,
            'oauth_signature_method' => 'PLAINTEXT',
            'oauth_signature'        => rawurlencode($this->secret).'&'.rawurlencode($tokenSecret),
        ];
        $header = self::buildHeader($auth);

        return Http::withHeaders(['Authorization'=>$header])
            ->get(rtrim($this->apiBase,'/').$path);
    }

    /** Signed POST (JSON body) using user token/secret */
    public function userPostJson(string $path, array $json, string $token, string $tokenSecret)
    {
        $auth = [
            'oauth_consumer_key'     => $this->key,
            'oauth_token'            => $token,
            'oauth_signature_method' => 'PLAINTEXT',
            'oauth_signature'        => rawurlencode($this->secret).'&'.rawurlencode($tokenSecret),
        ];
        $header = self::buildHeader($auth);

        return Http::withHeaders([
                'Authorization' => $header,
                'Content-Type'  => 'application/json',
                'Accept'        => 'application/json',
            ])->post(rtrim($this->apiBase,'/').$path, $json);
    }
}
