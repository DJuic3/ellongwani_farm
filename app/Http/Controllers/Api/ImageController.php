<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class ImageController extends Controller
{
    /**
     * Get all images from the website folder
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $basePath = public_path('website');
            // Use the request's scheme and host to get the correct URL for mobile apps
            $baseUrl = $request->getSchemeAndHttpHost() . '/website';
            
            if (!File::exists($basePath)) {
                return response()->json([
                    'success' => true,
                    'data' => [],
                    'message' => 'Website images folder not found.',
                ]);
            }

            $images = [];
            $files = File::files($basePath);
            
            // Filter only image files
            $imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];
            
            foreach ($files as $file) {
                $extension = strtolower($file->getExtension());
                
                if (in_array($extension, $imageExtensions)) {
                    $filename = $file->getFilename();
                    $fileSize = $file->getSize();
                    $lastModified = $file->getMTime();
                    
                    // URL encode the filename for proper URL handling
                    $encodedFilename = rawurlencode($filename);
                    
                    $images[] = [
                        'filename' => $filename,
                        'url' => "$baseUrl/$encodedFilename",
                        'size' => $fileSize,
                        'size_formatted' => $this->formatBytes($fileSize),
                        'extension' => $extension,
                        'last_modified' => date('c', $lastModified),
                        'mime_type' => $this->getMimeType($extension),
                    ];
                }
            }

            // Sort by filename
            usort($images, function($a, $b) {
                return strcmp($a['filename'], $b['filename']);
            });

            return response()->json([
                'success' => true,
                'data' => $images,
                'count' => count($images),
            ]);

        } catch (\Exception $e) {
            Log::error('ImageController@index error: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve images.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get a specific image by filename
     */
    public function show(Request $request, string $filename): JsonResponse
    {
        try {
            $basePath = public_path('website');
            // Use the request's scheme and host to get the correct URL for mobile apps
            $baseUrl = $request->getSchemeAndHttpHost() . '/website';
            
            // Decode the filename
            $decodedFilename = rawurldecode($filename);
            $filePath = $basePath . '/' . $decodedFilename;
            
            if (!File::exists($filePath)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Image not found.',
                ], 404);
            }

            $file = new \SplFileInfo($filePath);
            $extension = strtolower($file->getExtension());
            
            // Verify it's an image
            $imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];
            if (!in_array($extension, $imageExtensions)) {
                return response()->json([
                    'success' => false,
                    'message' => 'File is not an image.',
                ], 400);
            }

            $encodedFilename = rawurlencode($decodedFilename);
            
            return response()->json([
                'success' => true,
                'data' => [
                    'filename' => $decodedFilename,
                    'url' => "$baseUrl/$encodedFilename",
                    'size' => $file->getSize(),
                    'size_formatted' => $this->formatBytes($file->getSize()),
                    'extension' => $extension,
                    'last_modified' => date('c', $file->getMTime()),
                    'mime_type' => $this->getMimeType($extension),
                ],
            ]);

        } catch (\Exception $e) {
            Log::error('ImageController@show error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve image.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Format bytes to human readable format
     */
    private function formatBytes(int $bytes, int $precision = 2): string
    {
        $units = ['B', 'KB', 'MB', 'GB', 'TB'];
        
        for ($i = 0; $bytes > 1024 && $i < count($units) - 1; $i++) {
            $bytes /= 1024;
        }
        
        return round($bytes, $precision) . ' ' . $units[$i];
    }

    /**
     * Get MIME type for image extension
     */
    private function getMimeType(string $extension): string
    {
        $mimeTypes = [
            'jpg' => 'image/jpeg',
            'jpeg' => 'image/jpeg',
            'png' => 'image/png',
            'gif' => 'image/gif',
            'webp' => 'image/webp',
            'svg' => 'image/svg+xml',
        ];
        
        return $mimeTypes[$extension] ?? 'image/jpeg';
    }
}

