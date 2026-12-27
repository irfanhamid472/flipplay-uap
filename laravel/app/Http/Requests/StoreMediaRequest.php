<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMediaRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $isPartialUpdate = $this->isMethod('PATCH') || $this->isMethod('PUT');
        $mediaId = $this->route('media')?->id ?? $this->route('media');

        $titleRule = Rule::unique('media', 'title');
        if ($mediaId) {
            $titleRule = $titleRule->ignore($mediaId);
        }

        return [
            'title' => [
                $isPartialUpdate ? 'sometimes' : 'required',
                'string',
                'max:255',
                $titleRule,
            ],
            'type' => [
                $isPartialUpdate ? 'sometimes' : 'required',
                'string',
                'max:100',
            ],
            'genre' => [
                'nullable',
                'string',
                'max:100',
            ],
            'release_year' => [
                'nullable',
                'integer',
                'min:1900',
                'max:' . (date('Y') + 1),
            ],
            'thumbnail' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul media wajib diisi',
            'title.unique' => 'Judul media sudah terdaftar',
            'type.required' => 'Jenis media wajib diisi',
            'release_year.integer' => 'Tahun rilis harus berupa angka',
            'thumbnail.image' => 'Thumbnail harus berupa file gambar',
            'thumbnail.mimes' => 'Format thumbnail harus jpg, jpeg, png, atau webp',
            'thumbnail.max' => 'Ukuran thumbnail maksimal 2 MB',
        ];
    }
}
