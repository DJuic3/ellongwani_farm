<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CompanyPolicy;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;

class PolicyController extends Controller
{
    /**
     * Get all available policies
     * Returns both markdown file policies and database policies
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $farmId = $request->user()->current_farm_id;
            
            // Get markdown file policies
            $markdownPolicies = $this->getMarkdownPolicies();
            
            // Get database policies if farm is selected
            $databasePolicies = [];
            if ($farmId) {
                $databasePolicies = CompanyPolicy::where('farm_id', $farmId)
                    ->where('status', 'active')
                    ->latest('effective_date')
                    ->get()
                    ->map(function ($policy) {
                        return [
                            'id' => $policy->id,
                            'type' => 'database',
                            'title' => $policy->title,
                            'description' => $policy->description,
                            'category' => $policy->category,
                            'version' => $policy->version,
                            'effective_date' => $policy->effective_date?->toDateString(),
                            'expiry_date' => $policy->expiry_date?->toDateString(),
                            'created_at' => $policy->created_at->toISOString(),
                            'updated_at' => $policy->updated_at->toISOString(),
                        ];
                    })
                    ->values();
            }
            
            return response()->json([
                'success' => true,
                'data' => [
                    'markdown_policies' => $markdownPolicies,
                    'database_policies' => $databasePolicies,
                ],
            ]);

        } catch (\Exception $e) {
            Log::error('PolicyController@index error: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve policies.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get a specific policy by type (code-of-conduct, safety-policy, terms-and-conditions)
     * or by ID for database policies
     */
    public function show(Request $request, string $typeOrId): JsonResponse
    {
        try {
            // Check if it's a markdown policy type
            $markdownTypes = [
                'code-of-conduct' => 'CODE_OF_CONDUCT.md',
                'safety-policy' => 'SAFETY_POLICY.md',
                'terms-and-conditions' => 'TERMS_AND_CONDITIONS.md',
            ];

            if (isset($markdownTypes[$typeOrId])) {
                $policy = $this->getMarkdownPolicy($markdownTypes[$typeOrId], $typeOrId);
                
                if (!$policy) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Policy not found.',
                    ], 404);
                }

                return response()->json([
                    'success' => true,
                    'data' => $policy,
                ]);
            }

            // Otherwise, try to get from database
            $farmId = $request->user()->current_farm_id;
            
            if (!$farmId) {
                return response()->json([
                    'success' => false,
                    'message' => 'No farm selected.',
                ], 400);
            }

            $policy = CompanyPolicy::where('farm_id', $farmId)
                ->where('id', $typeOrId)
                ->where('status', 'active')
                ->with(['creator:id,name,email', 'approver:id,name,email'])
                ->first();

            if (!$policy) {
                return response()->json([
                    'success' => false,
                    'message' => 'Policy not found.',
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $policy->id,
                    'type' => 'database',
                    'title' => $policy->title,
                    'description' => $policy->description,
                    'content' => $policy->content,
                    'category' => $policy->category,
                    'status' => $policy->status,
                    'version' => $policy->version,
                    'effective_date' => $policy->effective_date?->toDateString(),
                    'expiry_date' => $policy->expiry_date?->toDateString(),
                    'created_by' => $policy->creator ? [
                        'id' => $policy->creator->id,
                        'name' => $policy->creator->name,
                        'email' => $policy->creator->email,
                    ] : null,
                    'approved_by' => $policy->approver ? [
                        'id' => $policy->approver->id,
                        'name' => $policy->approver->name,
                        'email' => $policy->approver->email,
                    ] : null,
                    'approved_at' => $policy->approved_at?->toISOString(),
                    'created_at' => $policy->created_at->toISOString(),
                    'updated_at' => $policy->updated_at->toISOString(),
                ],
            ]);

        } catch (\Exception $e) {
            Log::error('PolicyController@show error: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve policy.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get all markdown file policies
     */
    private function getMarkdownPolicies(): array
    {
        $policies = [];
        $basePath = base_path();
        
        $policyFiles = [
            'code-of-conduct' => 'CODE_OF_CONDUCT.md',
            'safety-policy' => 'SAFETY_POLICY.md',
            'terms-and-conditions' => 'TERMS_AND_CONDITIONS.md',
        ];

        foreach ($policyFiles as $type => $filename) {
            $filePath = $basePath . '/' . $filename;
            
            if (File::exists($filePath)) {
                $content = File::get($filePath);
                $title = $this->extractTitle($content, $type);
                
                $policies[] = [
                    'type' => 'markdown',
                    'slug' => $type,
                    'title' => $title,
                    'description' => $this->extractDescription($content),
                    'file_size' => File::size($filePath),
                    'last_modified' => File::lastModified($filePath) ? date('c', File::lastModified($filePath)) : null,
                ];
            }
        }

        return $policies;
    }

    /**
     * Get a specific markdown policy
     */
    private function getMarkdownPolicy(string $filename, string $type): ?array
    {
        $filePath = base_path() . '/' . $filename;
        
        if (!File::exists($filePath)) {
            return null;
        }

        $content = File::get($filePath);
        $title = $this->extractTitle($content, $type);

        return [
            'type' => 'markdown',
            'slug' => $type,
            'title' => $title,
            'description' => $this->extractDescription($content),
            'content' => $content,
            'file_size' => File::size($filePath),
            'last_modified' => File::lastModified($filePath) ? date('c', File::lastModified($filePath)) : null,
        ];
    }

    /**
     * Extract title from markdown content
     */
    private function extractTitle(string $content, string $default): string
    {
        // Try to get the first H1 heading
        if (preg_match('/^#\s+(.+)$/m', $content, $matches)) {
            return trim($matches[1]);
        }
        
        // Fallback to formatted default
        return ucwords(str_replace('-', ' ', $default));
    }

    /**
     * Extract description from markdown content (first paragraph after title)
     */
    private function extractDescription(string $content): ?string
    {
        // Remove the first H1 heading
        $content = preg_replace('/^#\s+.+$/m', '', $content);
        
        // Get the first paragraph (non-empty line)
        $lines = explode("\n", trim($content));
        foreach ($lines as $line) {
            $line = trim($line);
            if (!empty($line) && !preg_match('/^#/', $line) && !preg_match('/^[-*]/', $line)) {
                // Limit to 200 characters
                return strlen($line) > 200 ? substr($line, 0, 200) . '...' : $line;
            }
        }
        
        return null;
    }

    /**
     * Get all markdown policies (public, no authentication required)
     */
    public function markdownIndex(): JsonResponse
    {
        try {
            $policies = $this->getMarkdownPolicies();
            
            return response()->json([
                'success' => true,
                'data' => $policies,
            ]);

        } catch (\Exception $e) {
            Log::error('PolicyController@markdownIndex error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve policies.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get a specific markdown policy (public, no authentication required)
     */
    public function markdownShow(string $type): JsonResponse
    {
        try {
            $markdownTypes = [
                'code-of-conduct' => 'CODE_OF_CONDUCT.md',
                'safety-policy' => 'SAFETY_POLICY.md',
                'terms-and-conditions' => 'TERMS_AND_CONDITIONS.md',
            ];

            if (!isset($markdownTypes[$type])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid policy type. Valid types: code-of-conduct, safety-policy, terms-and-conditions',
                ], 400);
            }

            $policy = $this->getMarkdownPolicy($markdownTypes[$type], $type);
            
            if (!$policy) {
                return response()->json([
                    'success' => false,
                    'message' => 'Policy not found.',
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $policy,
            ]);

        } catch (\Exception $e) {
            Log::error('PolicyController@markdownShow error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve policy.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get policy content by category
     */
    public function byCategory(Request $request, string $category): JsonResponse
    {
        try {
            $farmId = $request->user()->current_farm_id;
            
            if (!$farmId) {
                return response()->json([
                    'success' => false,
                    'message' => 'No farm selected.',
                ], 400);
            }

            $policies = CompanyPolicy::where('farm_id', $farmId)
                ->where('category', $category)
                ->where('status', 'active')
                ->latest('effective_date')
                ->get()
                ->map(function ($policy) {
                    return [
                        'id' => $policy->id,
                        'type' => 'database',
                        'title' => $policy->title,
                        'description' => $policy->description,
                        'category' => $policy->category,
                        'version' => $policy->version,
                        'effective_date' => $policy->effective_date?->toDateString(),
                        'expiry_date' => $policy->expiry_date?->toDateString(),
                        'created_at' => $policy->created_at->toISOString(),
                    ];
                })
                ->values();

            return response()->json([
                'success' => true,
                'data' => $policies,
            ]);

        } catch (\Exception $e) {
            Log::error('PolicyController@byCategory error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve policies by category.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}

