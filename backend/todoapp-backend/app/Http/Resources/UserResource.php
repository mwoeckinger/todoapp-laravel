<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
JsonResource::withoutWrapping();
class UserResource extends JsonResource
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
            'username'  => $this->name,        // mappt DB-Feld "name" -> "username"
            'firstName' => $this->first_name,  // snake -> camel
            'lastName'  => $this->last_name,
            'email'     => $this->email,
            'isAdmin'  => (bool) $this->is_admin,
        ];
    }
}
