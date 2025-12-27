@component('mail::layout')
  {{-- Header --}}
  @slot('header')
    @component('mail::header', ['url' => config('app.url')])
      {{ $appName }}
    @endcomponent
  @endslot

# Complete your profile

{!! nl2br(e($text)) !!}

@component('mail::button', ['url' => $link, 'color' => 'primary'])
Open Form
@endcomponent

If the button doesn’t work, copy and paste this link into your browser:

{{ $link }}

  {{-- Footer --}}
  @slot('footer')
    @component('mail::footer')
      © {{ date('Y') }} {{ $appName }}. All rights reserved.
    @endcomponent
  @endslot
@endcomponent
