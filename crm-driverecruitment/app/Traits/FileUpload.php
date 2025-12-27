<?php

namespace App\Traits;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

trait FileUpload
{
    /**
     * Upload a file to the specified directory
     *
     * @param UploadedFile $file
     * @param string $directory
     * @param string|null $filename
     * @param string $disk
     * @return array|null Returns array with file info or null if failed
     */
    public function uploadFile(
        UploadedFile $file,
        string $directory = 'uploads',
        ?string $filename = null,
        string $disk = 'public'
    ): ?array {
        if (!$file->isValid()) {
            return null;
        }

        $originalName = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
        $extension = $file->getClientOriginalExtension();
        $filename = $filename ?: Str::uuid().'.'.$extension;
        
        $path = $file->storeAs($directory, $filename, $disk);

        if (!$path) {
            return null;
        }

        return [
            'path' => $path,
            'original_name' => $originalName,
            'extension' => $extension,
            'size' => $file->getSize(),
            'mime_type' => $file->getClientMimeType(),
            'disk' => $disk
        ];
    }

    /**
     * Delete a file from storage
     *
     * @param string $path
     * @param string $disk
     * @return bool
     */
    public function deleteFile(string $path, string $disk = 'public'): bool
    {
        if (empty($path)) {
            return false;
        }

        return Storage::disk($disk)->delete($path);
    }

    /**
     * Get the file URL from storage
     *
     * @param string|null $path
     * @param string $disk
     * @return string|null
     */
    public function getFileUrl(?string $path, string $disk = 'public'): ?string
    {
        if (empty($path)) {
            return null;
        }

        if (!Storage::disk($disk)->exists($path)) {
            return null;
        }

        return Storage::disk($disk)->url($path);
    }

    /**
     * Get the temporary URL for protected files
     *
     * @param string $path
     * @param \DateTimeInterface $expiration
     * @param string $disk
     * @return string|null
     */
    public function getTemporaryUrl(string $path, \DateTimeInterface $expiration, string $disk = 'public'): ?string
    {
        if (empty($path) || !Storage::disk($disk)->exists($path)) {
            return null;
        }

        try {
            return Storage::disk($disk)->temporaryUrl($path, $expiration);
        } catch (\Exception $e) {
            return null;
        }
    }

    /**
     * Get the file size in human readable format
     *
     * @param UploadedFile|int $file Can be file object or size in bytes
     * @return string
     */
    public function getFileSize($file): string
    {
        $bytes = $file instanceof UploadedFile ? $file->getSize() : $file;
        
        if ($bytes === 0) {
            return '0 B';
        }

        $units = ['B', 'KB', 'MB', 'GB', 'TB'];
        $factor = floor(log($bytes, 1024));
        
        return round($bytes / pow(1024, $factor), 2).' '.$units[$factor];
    }

    /**
     * Get the file extension
     *
     * @param UploadedFile|string $file Can be file object or filename
     * @return string
     */
    public function getFileExtension($file): string
    {
        $extension = $file instanceof UploadedFile 
            ? $file->getClientOriginalExtension()
            : pathinfo($file, PATHINFO_EXTENSION);

        return strtolower($extension);
    }

    /**
     * Check if file is of specific type(s)
     *
     * @param UploadedFile|string $file
     * @param array|string $extensions
     * @return bool
     */
    public function isFileType($file, $extensions): bool
    {
        $fileExtension = $this->getFileExtension($file);
        
        if (is_array($extensions)) {
            return in_array($fileExtension, $extensions);
        }
        
        return $fileExtension === $extensions;
    }
}