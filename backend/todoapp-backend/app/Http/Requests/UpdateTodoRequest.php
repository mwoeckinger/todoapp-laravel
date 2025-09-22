<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTodoRequest extends FormRequest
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
        $previous_due_date = $this->route('todo')->due_date ?? 'today';
        return [
            'title'    => ['sometimes','string','max:255'],
            'due_date'  => ['nullable','date','after_or_equal:today'],
            'priority' => ['nullable','in:low,medium,high'],
            'done'     => ['sometimes','boolean'],
        ];
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('dueDate')) {
            $this->merge([
                'due_date' => $this->input('dueDate'),
            ]);
        }
    }
}
