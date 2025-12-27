<?php

namespace App\Http\Controllers;

use App\Mail\FormLinkEmail;
use App\Services\SmsEveryone;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class FormLinkController extends Controller
{
    /**
     * Email the profile link to one or more recipients.
     */
    public function sendEmailLink(Request $request)
    {
        $data = $request->validate([
            'link'     => ['required', 'url'],
            'emails'   => ['required', 'array', 'min:1'],
            'emails.*' => ['email:rfc,dns'],
            'subject'  => ['nullable', 'string', 'max:120'],
            'message'  => ['nullable', 'string', 'max:5000'],
        ]);

        $sent = 0;
        foreach ($data['emails'] as $addr) {
            Mail::to($addr)->queue(
                new FormLinkEmail(
                    link:        $data['link'],
                    messageBody: $data['message'] ?? '',
                    subjectLine: $data['subject'] ?? null
                )
            );
            $sent++;
        }

        return response()->json([
            'success' => true,
            'sent'    => $sent,
        ]);
    }

    /**
     * SMS the profile link using SMS Everyone REST API.
     * Frontend calls: POST /api/form/send-sms-link
     */
    public function sendSmsLink(Request $request, SmsEveryone $sms)
    {
        $data = $request->validate([
            'link'      => ['required', 'url'],
            'numbers'   => ['required', 'array', 'min:1'],
            'numbers.*' => ['string'],
            'message'   => ['nullable', 'string', 'max:2000'],
        ]);

        // Start with whatever the FE provided
        $text = trim((string) ($data['message'] ?? ''));

        // Append the link ONLY if it's not already in the message
        if ($data['link'] && stripos($text, $data['link']) === false) {
            $text = trim($text . "\n" . $data['link']);
        }

        // Normalise and de-dupe numbers (E.164 → MSISDN for the provider)
        $msisdns = collect($data['numbers'])
            ->map(fn ($n) => \App\Services\SmsEveryone::toMsisdn((string) $n))
            ->filter()            // remove null/invalid
            ->unique()
            ->values()
            ->all();

        if (empty($msisdns)) {
            return response()->json([
                'success' => false,
                'message' => 'No valid destination numbers after normalising.',
            ], 422);
        }

        $resp = $sms->sendCampaign($msisdns, $text);

        $ok = is_array($resp) && array_key_exists('Code', $resp) && (int) $resp['Code'] === 0;

        return response()->json([
            'success'  => $ok,
            'provider' => $resp,
        ], $ok ? 200 : 422);
    }
}
