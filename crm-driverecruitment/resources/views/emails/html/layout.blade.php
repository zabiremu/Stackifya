<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
    <title>{{ $title ?? config('app.name') }}</title>
    <style type="text/css" rel="stylesheet" media="all">
        /* Base styles */
        body {
            width: 100% !important;
            height: 100%;
            margin: 0;
            padding: 0;
            -webkit-text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            line-height: 1.4;
            color: #333333;
            background-color: #f5f5f5;
        }
        
        /* Layout styles */
        .email-wrapper {
            width: 100%;
            margin: 0;
            padding: 0;
            background-color: #f5f5f5;
        }
        
        .email-content {
            width: 100%;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }
        
        .email-header {
            background-color: #ffffff;
            padding: 20px;
            text-align: center;
            border-bottom: 1px solid #eeeeee;
        }
        
        .email-body {
            background-color: #ffffff;
            padding: 30px;
        }
        
        .email-footer {
            background-color: #f5f5f5;
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #777777;
        }
        
        /* Responsive styles */
        @media only screen and (max-width: 600px) {
            .email-content {
                width: 100% !important;
            }
        }
    </style>
</head>
<body>
    <table class="email-wrapper" width="100%" cellpadding="0" cellspacing="0">
        <tr>
            <td align="center">
                <table class="email-content" width="100%" cellpadding="0" cellspacing="0">
                    <!-- Header -->
                    @if(isset($header))
                    <tr>
                        <td class="email-header">
                            {{ $header }}
                        </td>
                    </tr>
                    @endif
                    
                    <!-- Email Body -->
                    <tr>
                        <td class="email-body" width="100%">
                            {{ $slot }}
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    @if(isset($footer))
                    <tr>
                        <td class="email-footer">
                            {{ $footer }}
                        </td>
                    </tr>
                    @endif
                </table>
            </td>
        </tr>
    </table>
</body>
</html>