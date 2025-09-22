<?php

namespace App\Http\Controllers;

use App\Http\Requests\CreateTodoRequest;
use App\Http\Requests\UpdateTodoRequest;
use App\Http\Resources\TodoResource;
use App\Models\Todo;
use App\TodoRepository;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class TodoController extends Controller
{
    private TodoRepository $repo;
    public function __construct(TodoRepository $todoRepo)
    {
        $this->repo = $todoRepo;
    }
    public function index(Request $request)
    {
        //nur eigene To-dos evtl noch pagination einbauen
        $todos = $this->repo->getUserTodos($request->user()->id);
        //JSON-Shape Response via Resource
        return TodoResource::collection($todos);
    }

    public function show(Request $request, int $id)
    {
        $t = $this->repo->getTodoById($id, $request->user()->id);
        return new TodoResource($t);
    }

    public function store(CreateTodoRequest $request)
    {
        $data = $request->validated();

        $todo = $this->repo->createTodo($data);

        return response()->json($todo, 201);
    }

    public function update(UpdateTodoRequest $request, int $id)
    {

        $data = $request->validated();

        $updated = $this->repo->updateTodo($data, $id, $request->user()->id);

        return new TodoResource($updated);
    }

    public function destroy(Request $request, int $id)
    {
        $todo = $this->repo->deleteTodo($id, $request->user()->id);
        return response()->noContent(); // 204
    }
}
