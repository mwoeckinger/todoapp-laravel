<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Policies im COntroller prüfen
        return true;
    }

    public function rules(): array
    {
        //Ziel-User aus Route (Admin: /api/users/{user})
        $routeUser = $this->route('user'); // kann Model, ID oder null sein
        $routeId   = $routeUser instanceof User
            ? $routeUser->id
            : (is_numeric($routeUser) ? (int) $routeUser : null);

        //Fallback: eingeloggter User (Self-Service: /api/me)
        $targetId  = $routeId ?? ($this->user()?->id);

        $isSelf = $targetId !== null
            && $this->user()
            && ((int) $targetId === (int) $this->user()->id);

        $rules = [
            'first_name' => ['sometimes','string','max:255'],
            'last_name'  => ['sometimes','string','max:255'],
            'name'   => ['sometimes','string','max:255', Rule::unique('users','name')->ignore($targetId)],
            'email'      => ['sometimes','email','max:255',  Rule::unique('users','email')->ignore($targetId)],

            // Passwort-Update nur wenn gesendet
            'password'              => ['sometimes','string','min:8','confirmed'],
            'password_confirmation' => ['required_with:password','string','min:8'],
        ];

        // Beim Self-Update: altes Passwort verlangen, wenn Passwort ODER E-Mail geändert wird
        if ($isSelf) {
            $rules['current_password'] = ['required_with:password,email','current_password:web'];
        }

        return $rules;
    }

    protected function prepareForValidation(): void
    {
        //frontend schickt "username" -> auf "name" mappen
        if ($this->has('username')) $this->merge(['name' => $this->input('username')]);
        if ($this->has('firstName')) $this->merge(['first_name' => $this->input('firstName')]);
        if ($this->has('lastName')) $this->merge(['last_name' => $this->input('lastName')]);

        if ($this->has('currentPassword')) $this->merge(['current_password' => $this->input('currentPassword')]);
        if ($this->has('newPassword')) $this->merge(['password' => $this->input('newPassword')]);
        if ($this->has('passwordConfirmation')) $this->merge(['password_confirmation' => $this->input('passwordConfirmation')]);
    }
}
