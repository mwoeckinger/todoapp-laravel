<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
JsonResource::withoutWrapping();
class TodoResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id'        => $this->id,
            'title'     => $this->title,
            'dueDate'   => $this->due_date?->toISOString(),   // snake -> camel
            'priority'  => $this->priority?? 'medium', // default value
            'done'      => (bool) $this->done, // cast to boolean
            'createdAt' => $this->created_at, // snake -> camel
            'updatedAt' => $this->updated_at,
        ];
    }
}
