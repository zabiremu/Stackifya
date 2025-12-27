<?php

namespace App\Services;

use GuzzleHttp\Client;
use GuzzleHttp\Exception\GuzzleException;

class FacebookPagePoster
{
    private Client $http;
    private string $base;
    private string $pageId;
    private string $token;
    private string $proof;

    public function __construct()
    {
        $this->http   = new Client(['timeout' => 20]);
        $this->base   = rtrim((string) config('services.facebook.graph'), '/');
        $this->pageId = (string) config('services.facebook.page_id');

        // Support either key name to be safe:
        $this->token  = (string) (config('services.facebook.page_token') ?? config('services.facebook.token'));
        $this->proof  = hash_hmac('sha256', $this->token, (string) config('services.facebook.app_secret'));

        if (!$this->token || !$this->pageId) {
            throw new \RuntimeException('Facebook page token or page ID missing.');
        }
    }

    public function postToFeed(string $message, ?string $link = null): array
    {
        $form = [
            'access_token'    => $this->token,
            'appsecret_proof' => $this->proof,
            'message'         => trim($message),
        ];
        if ($link) $form['link'] = $link;

        $res = $this->http->post("{$this->base}/{$this->pageId}/feed", ['form_params' => $form]);
        return json_decode((string) $res->getBody(), true);
    }

    public function postPhoto(string $imageUrl, ?string $caption = null): array
    {
        $form = [
            'access_token'    => $this->token,
            'appsecret_proof' => $this->proof,
            'url'             => $imageUrl,
        ];
        if ($caption) $form['caption'] = trim($caption);

        $res = $this->http->post("{$this->base}/{$this->pageId}/photos", ['form_params' => $form]);
        return json_decode((string) $res->getBody(), true);
    }

    public function postPhotoBinary(string $absPath, ?string $caption = null): array
    {
        $multipart = [
            ['name' => 'access_token',    'contents' => $this->token],
            ['name' => 'appsecret_proof', 'contents' => $this->proof],
            ['name' => 'source',          'contents' => fopen($absPath, 'r')],
        ];
        if ($caption) $multipart[] = ['name' => 'caption', 'contents' => trim($caption)];

        $res = $this->http->post("{$this->base}/{$this->pageId}/photos", ['multipart' => $multipart]);
        return json_decode((string) $res->getBody(), true);
    }
}
