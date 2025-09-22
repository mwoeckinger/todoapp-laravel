<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    // Login: akzeptiert 'username' ODER 'email' + 'password'
    public function login(Request $request)
    {
        $data = $request->validate([
            'login'    => ['required','string'],
            'password' => ['required','string'],
        ]);

        $field = filter_var($data['login'], FILTER_VALIDATE_EMAIL) ? 'email' : 'name';

        if (! Auth::attempt([$field => $data['login'], 'password' => $data['password']])) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        $request->session()->regenerate(); // Session fixation Schutz

        return new UserResource(Auth::user());
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate(); // Session leeren
        $request->session()->regenerateToken();

        return response()->noContent(); // 204
    }
}
