<?php

namespace App;

interface TodoRepository
{
    public function getUserTodos(int $userId);
    public function createTodo(array $data);

    public function updateTodo(array $data, int $todoId, int $userId);

    public function deleteTodo(int $todoId, int $userId);

    public function getTodoById( int $todoId, int $userId );
}
