<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreateUserRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true; //Policy wird im Controller geprüft
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'first_name' => ['required','string','max:255'],
            'last_name'  => ['required','string','max:255'],
            'name'   => ['required','string','max:255','unique:users,name'],
            'email'      => ['required','email', 'min:4','max:255','unique:users,email'],
            'password'   => ['required','string','min:8', 'confirmed'],
            'password_confirmation' => ['required','string','min:8']
        ];
    }

    protected function prepareForValidation() : void
    {
        // Optional: frontend schickt "username" -> auf "name" mappen
        if ($this->has('username')) $this->merge(['name' => $this->input('username')]);
        if ($this->has('firstName')) $this->merge(['first_name' => $this->input('firstName')]);
        if ($this->has('lastName')) $this->merge(['last_name' => $this->input('lastName')]);
        if ($this->has('passwordConfirmation')) $this->merge(['password_confirmation' => $this->input('passwordConfirmation')]);

    }
}
