<?php

namespace App\Notifications;

use App\Models\CalendarEvent;
use App\Models\EventCategory;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class EventInvitationNotification extends Notification implements ShouldQueue
{
    use Queueable;

    protected $event;
    protected $category;
    protected $organizerName;
    protected $organizerType;
    /**
     * Create a new notification instance.
     */
    public function __construct(CalendarEvent $event, ?EventCategory $category, string $organizerName, string $organizerType)
    {
        $this->event = $event;
        $this->category = $category;
        $this->organizerName = $organizerName;
        $this->organizerType = $organizerType;
    }

    /**
     * Get the notification's delivery channels.
     */
    public function via($notifiable): array
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail($notifiable): MailMessage
    {
        $categoryName = $this->category ? $this->category->name : 'Event';
        $categoryColor = $this->getCategoryColor($this->category?->color);


        $startDate = \Carbon\Carbon::parse($this->event->start_date);
        $formattedDate = $startDate->format('l, F j, Y');

        $timeInfo = '';
        if ($this->event->all_day) {
            $timeInfo = 'All Day';
        } elseif ($this->event->start_time) {
            $timeInfo = \Carbon\Carbon::parse($this->event->start_time)->format('g:i A');
            if ($this->event->end_time) {
                $timeInfo .= ' - ' . \Carbon\Carbon::parse($this->event->end_time)->format('g:i A');
            }
        }

        $message = (new MailMessage)
            ->subject('Event Invitation: ' . $this->event->title)
            ->greeting('Hello ' . $this->organizerName . '!')
            ->line('You have been invited to an event:')
            ->line('**' . $this->event->title . '**');

        if ($this->event->description) {
            $message->line('📝 **Description:** ' . $this->event->description);
        }

        $notesText = $this->event->notes ?: "N/A";
        if ($notesText) {
            $message->line('🗒 **Notes:** ' . $notesText);
        }

        $message->line('📅 **Date:** ' . $formattedDate);

        if ($timeInfo) {
            $message->line('🕐 **Time:** ' . $timeInfo);
        }

        if ($this->event->location) {
            $message->line('📍 **Location:** ' . $this->event->location);
        }

        $message->line('🏷️ **Category:** ' . $categoryName);

        // Get other organizers
        $otherOrganizers = $this->getOtherOrganizers();
        if (!empty($otherOrganizers)) {
            $message->line('👥 **Other Participants:** ' . implode(', ', $otherOrganizers));
        }

        $message->line('Please make sure to mark this date on your calendar.')
            ->line('If you have any questions, please contact the event organizer.')
            ->salutation('Best regards, ' . config('app.name'));

        return $message;
    }

    /**
     * Get other organizers for the event
     */
    private function getOtherOrganizers(): array
    {
        $organizers = [];

        foreach ($this->event->organizers as $organizer) {
            $name = null;

            if ($organizer->organizer_type === 'candidate') {
                $candidate = \App\Models\Candidate::find($organizer->organizer_id);
                $name = $candidate?->name;
            } elseif ($organizer->organizer_type === 'client') {
                $client = \App\Models\Client::find($organizer->organizer_id);
                $name = $client?->company_name;
            }

            if ($name && $name !== $this->organizerName) {
                $organizers[] = $name;
            }
        }

        if (method_exists($this->event, 'participants')) {
            $participants = $this->event->participants;
            if (is_iterable($participants)) {
                foreach ($participants as $p) {
                    $name = $p->name ?? null;
                    if ($name && $name !== $this->organizerName) {
                        $organizers[] = $name;
                    }
                }
            } elseif ($participants) {
                $name = $participants->name ?? null;
                if ($name && $name !== $this->organizerName) {
                    $organizers[] = $name;
                }
            }
        }

        return $organizers;
    }

    /**
     * Get category color hex code
     */
    private function getCategoryColor(?string $color): string
    {
        $colorMap = [
            'primary' => '#3788d8',
            'success' => '#22c55e',
            'danger' => '#ef4444',
            'warning' => '#f59e0b',
        ];

        if ($color && str_starts_with($color, '#')) {
            return $color;
        }

        return $colorMap[strtolower($color ?? 'primary')] ?? $colorMap['primary'];
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray($notifiable): array
    {
        return [
            'event_id' => $this->event->id,
            'event_title' => $this->event->title,
            'event_date' => $this->event->start_date,
            'category' => $this->category?->name,
        ];
    }
}
