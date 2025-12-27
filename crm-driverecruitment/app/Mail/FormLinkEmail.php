<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class FormLinkEmail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $link,
        public string $messageBody = '',
        public ?string $subjectLine = null
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->subjectLine ?: 'Complete your profile - ' . config('app.name'),
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.form_link',
            with: [
                'link'     => $this->link,
                'text'     => $this->messageBody,
                'appName'  => config('app.name'),
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
