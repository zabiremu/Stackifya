@props(['url' => ''])
<table width="100%">
    <tr>
        <td align="center">
            <a href="{{ $url }}" target="_blank">
                @if(config('mail.logo'))
                    <img src="{{ config('mail.logo') }}" alt="{{ config('app.name') }}" style="height: 50px;">
                @else
                    <h1 style="color: #333333; margin: 0;">{{ config('app.name') }}</h1>
                @endif
            </a>
        </td>
    </tr>
</table>