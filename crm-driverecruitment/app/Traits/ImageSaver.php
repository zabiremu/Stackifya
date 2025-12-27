<?php

namespace App\Traits;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

trait ImageSaver
{

    public function saveImage(UploadedFile $image, string $directory = 'candidates'): ?string
    {
        if (!$image->isValid()) {
            return null;
        }

        $filename = Str::uuid() . '.' . $image->getClientOriginalExtension();
        $path = $image->storeAs($directory, $filename, 'public'); // saves to storage/app/{directory}

        return $path; // relative path, e.g., 'candidates/uuid.jpg'
    }
}