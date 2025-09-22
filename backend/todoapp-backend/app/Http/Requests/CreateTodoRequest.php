<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreateTodoRequest extends FormRequest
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
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'user_id' => ['required', 'exists:users,id'],
            'title' => ['required', 'string', 'max:255'],
            'due_date' => ['nullable', 'date', 'after:today'],
            'priority' => ['nullable', 'in:low,medium,high'],

        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['user_id'  => $this->user()->id]);

        if ($this->has('dueDate')) {$this->merge(['due_date' => $this->input('dueDate')]);}
    }
}
