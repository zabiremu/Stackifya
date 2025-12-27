<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Config;

class DebugMailConfig extends Command
{
    protected $signature = 'debug:mail-config';
    protected $description = 'Debug mail configuration';

    public function handle()
    {
        $this->info('=== Mail Configuration Debug ===');
        $this->newLine();

        // Check mail configuration
        $this->info('📧 Mail Settings:');
        $this->line('MAIL_MAILER: ' . config('mail.default'));
        $this->line('MAIL_HOST: ' . config('mail.mailers.smtp.host'));
        $this->line('MAIL_PORT: ' . config('mail.mailers.smtp.port'));
        $this->line('MAIL_USERNAME: ' . (config('mail.mailers.smtp.username') ?: '❌ NOT SET'));
        $this->line('MAIL_PASSWORD: ' . (config('mail.mailers.smtp.password') ? '✅ SET' : '❌ NOT SET'));
        $this->line('MAIL_ENCRYPTION: ' . config('mail.mailers.smtp.encryption'));
        $this->line('MAIL_FROM_ADDRESS: ' . config('mail.from.address'));
        $this->line('MAIL_FROM_NAME: ' . config('mail.from.name'));
        $this->newLine();

        // Check queue configuration
        $this->info('⚡ Queue Settings:');
        $this->line('QUEUE_CONNECTION: ' . config('queue.default'));
        $this->newLine();

        // Check if credentials are set
        $issues = [];
        
        if (!config('mail.mailers.smtp.username')) {
            $issues[] = '❌ MAIL_USERNAME is not set in .env';
        }
        
        if (!config('mail.mailers.smtp.password')) {
            $issues[] = '❌ MAIL_PASSWORD is not set in .env';
        }
        
        if (!config('mail.from.address')) {
            $issues[] = '❌ MAIL_FROM_ADDRESS is not set in .env';
        }

        if (!empty($issues)) {
            $this->error('🚨 Issues Found:');
            foreach ($issues as $issue) {
                $this->line($issue);
            }
            $this->newLine();
            $this->error('Please update your .env file and run: php artisan config:clear');
        } else {
            $this->info('✅ Mail configuration looks good!');
            $this->newLine();
            $this->info('Try sending a test email:');
            $this->line('php artisan test:event-email your-email@example.com');
        }

        return 0;
    }
}

