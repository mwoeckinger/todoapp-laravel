<?php

namespace Feature;

use App\Http\Requests\CreateUserRequest;
use App\Models\User;
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithoutMiddleware;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;
    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(VerifyCsrfToken::class); // nur CSRF aus
    }
    public function test_register_with_valid_data_creates_user_and_logs_in(): void
    {

        $response = $this->postJson('/register', [
            'firstName' => 'Mike',
            'lastName'  => 'Tester',
            'username'  => 'mike',
            'email'     => 'mike@example.com',
            'password'  => 'secret1234',
            'passwordConfirmation' => 'secret1234',
        ]);

        $response->assertCreated()
            ->assertJsonFragment(['username' => 'mike']);

        $this->assertAuthenticated(); // User eingeloggt?
        $this->assertDatabaseHas('users', ['email' => 'mike@example.com']);
    }

    /**  */
    public function test_register_with_invalid_data_returns_error() {
        $response = $this->postJson('/register', [new CreateUserRequest(
            [
                'firstName' => '', // fehlt
                'lastName'  => 'Tester',
                'username'  => 'mike',
                'email'     => 'invalid-email', // ungültig
                'password'  => 'short', // zu kurz
                'passwordConfirmation' => 'short',
            ]
        )]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['first_name', 'email', 'password']);
    }
    public function test_login_with_email_and_password_returns_user(): void
    {
        $user = User::factory()->create(['password' => bcrypt('secret1234')]);

        $response = $this->postJson('/login', [
            'login'    => $user->email,
            'password' => 'secret1234',
        ]);

        $response->assertOk()
            ->assertJsonFragment(['email' => $user->email]);
    }
}
