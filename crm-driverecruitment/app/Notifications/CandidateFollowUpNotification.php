<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class CandidateFollowUpNotification extends Notification
{
    public $note;
    public $date;

    public function __construct($note, $date)
    {
        $this->note = $note;
        $this->date = $date;
    }

    public function via($notifiable)
    {
        return ['database']; // Only saved in DB for CRM
    }

    public function toDatabase($notifiable)
    {
        return [
            'follow_up_note' => $this->note,
            'follow_up_date' => $this->date,
        ];
    }
}