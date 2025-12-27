@component('mail::layout')
{{-- Header --}}
@slot('header')
@component('mail::header', ['url' => config('app.url')])
{{ $appName }}
@endcomponent
@endslot

# Welcome, {{ $user->name }}!

Thank you for registering with {{ $appName }}. We're excited to have you on board!

Here are your account details:
- **Name:** {{ $user->name }}
- **Email:** {{ $user->email }}
- **Account Created:** {{ $user->created_at->format('F j, Y') }}

@component('mail::button', ['url' => url('/dashboard'), 'color' => 'primary'])
Access Your Dashboard
@endcomponent

If you have any questions, please don't hesitate to contact our support team.

{{-- Footer --}}
@slot('footer')
@component('mail::footer')
© {{ date('Y') }} {{ $appName }}. All rights reserved.
@endcomponent
@endslot
@endcomponent