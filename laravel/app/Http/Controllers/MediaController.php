<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    public function index(Request $request)
    {
        $query = Media::with('users');

        if ($request->filled('title')) {
            $query->where('title', 'like', '%' . $request->query('title') . '%');
        }

        $media = $query->paginate(10);

        return MediaResource::collection($media);
    }

    public function store(StoreMediaRequest $request): JsonResponse
    {
        $data = $request->validated();

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail'] = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        $media = Media::create($data);

        return (new MediaResource($media))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Media $media): MediaResource
    {
        $media->load('users');

        return new MediaResource($media);
    }

    public function update(StoreMediaRequest $request, Media $media): MediaResource
    {
        $data = $request->validated();

        if ($request->hasFile('thumbnail')) {
            if ($media->thumbnail && Storage::disk('public')->exists($media->thumbnail)) {
                Storage::disk('public')->delete($media->thumbnail);
            }

            $data['thumbnail'] = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        $media->update($data);

        return new MediaResource($media);
    }

    public function destroy(Media $media): JsonResponse
    {
        if ($media->thumbnail && Storage::disk('public')->exists($media->thumbnail)) {
            Storage::disk('public')->delete($media->thumbnail);
        }

        $media->delete();

        return response()->json([
            'message' => 'Media berhasil dihapus',
        ], 200);
    }
}
