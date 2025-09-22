<?php

namespace App\Http\Controllers;

use App\Http\Requests\CreateUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Util\Util;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
class UserController extends Controller
{
    use AuthorizesRequests;

    // ADMIN: Liste aller User
    public function index()
    {
        $this->authorize('viewAny', [User::class]);
        return UserResource::collection(
            User::orderBy('id')
                ->get()
                ->except(request()->user()->id));
    }

    // ÖFFENTLICH: Registrierung (Gast)
    public function store(CreateUserRequest $request)
    {
        $data = $request->validated();

        //echo ($data->toJson());
        $user = User::create($data);

        // Optional: Auto-Login für SPA
        Auth::login($user);
        $request->session()->regenerate();

        return response()->json(['message' => 'Registered', new UserResource($user)], 201);
    }

    // ADMIN: Einzelnen User anzeigen
    public function show(User $user)
    {
        $this->authorize('view', $user);
        $id = $user->id;
        //user aus der DB holen
        $user = User::findOrFail($id);
        return new UserResource($user);
    }

    // ADMIN: User aktualisieren
    public function update(UpdateUserRequest $request, User $user)
    {
        $this->authorize('update', $user);
        $data = $request->validated();

        $user->fill($data);
        $user->save();

        return response()->json(['message' => 'Updated', new UserResource($user)], 201);
    }

    // ADMIN: User löschen
    public function destroy(User $user)
    {
        $this->authorize('delete', $user);
        $user->delete();
        return response()->noContent(); // 204
    }


}
