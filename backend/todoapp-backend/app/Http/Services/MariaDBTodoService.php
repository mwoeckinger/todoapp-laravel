<?php

namespace App\Http\Services;

use App\Models\Todo;
use App\TodoRepository;

class MariaDBTodoService implements TodoRepository
{

    public function getUserTodos(int $userId) : \Illuminate\Database\Eloquent\Collection
    {
        return Todo::where('user_id', $userId)
            ->orderBy('id')->get();
    }

    public function createTodo(array $data): Todo
    {
        return Todo::create($data);
    }

    public function updateTodo(array $data,int $todoId, int $userId) : Todo
    {
        $todo = Todo::where('user_id', $userId)->findOrFail($todoId);
        $todo->fill($data);
        $todo->save();
        return $todo;
    }

    public function deleteTodo(int $todoId, int $userId) : Todo
    {
        $todo= Todo::where('user_id', $userId)->findOrFail($todoId);
        $todo->delete();
        return $todo;
    }

    public function getTodoById(int $todoId, int $userId) : Todo
    {
        return Todo::where('user_id', $userId)->findOrFail($todoId);
    }
}
