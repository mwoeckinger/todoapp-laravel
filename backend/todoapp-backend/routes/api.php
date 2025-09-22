<?php

use App\Http\Controllers\MeController;
use App\Http\Controllers\UserController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\TodoController;

Route::middleware('auth:sanctum')->group(function () {
    // Self-Service (aktueller eingeloggter User)
    Route::get('/me', [MeController::class, 'show']);
    Route::put('/me', [MeController::class, 'update']);
    Route::delete('/me', [MeController::class, 'destroy']);

    // Admin-User-Management
    Route::apiResource('users', UserController::class)->except(['store']);

    // Todos
    Route::apiResource('todos', TodoController::class);
});
