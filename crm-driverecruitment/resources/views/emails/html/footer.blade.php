@props([])
<table width="100%">
    <tr>
        <td align="center">
            <p style="margin: 5px 0;">
                © {{ date('Y') }} {{ config('app.name') }}. All rights reserved.
            </p>
            <p style="margin: 5px 0; font-size: 11px; color: #999999;">
                If you're having trouble clicking the button, copy and paste the URL below into your web browser.
            </p>
            <p style="margin: 5px 0; font-size: 11px; color: #999999;">
                <a href="{{ config('app.url') }}" style="color: #999999; text-decoration: underline;">
                    {{ config('app.url') }}
                </a>
            </p>
            @if(config('mail.social_links'))
            <p style="margin: 15px 0 5px;">
                @foreach(config('mail.social_links') as $network => $url)
                    <a href="{{ $url }}" style="margin: 0 5px; display: inline-block;">
                        <img src="{{ asset("images/social/{$network}.png") }}" alt="{{ ucfirst($network) }}" width="24">
                    </a>
                @endforeach
            </p>
            @endif
        </td>
    </tr>
</table>