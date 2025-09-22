<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class MeController extends Controller
{
    use AuthorizesRequests;

    /**
     * GET /api/me
     * Gibt den aktuell authentifizierten User zurück.
     */
    public function show(Request $request)
    {
        return new UserResource($request->user());
    }

    /**
     * PUT /api/me
     * Aktualisiert Profildaten des eingeloggten Users.
     * Optional: first_name, last_name, username (-> name), email, password
     */
    public function update(UpdateUserRequest $request)
    {
        $user = $request->user();
        $data = $request->validated();

        $user->fill($data);
        $user->save();

        return response()->json([
            'message' => 'Updated',
            'user'    => $user,
        ]);
    }

    /**
     * DELETE /api/me
     * Loggt den User aus, invalidiert die Session und löscht den Account.
     */
    public function destroy(Request $request)
    {
        $user = $request->user();

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        $user->delete();

        return response()->noContent(); // 204
    }

}
