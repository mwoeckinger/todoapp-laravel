<?php

namespace Tests\Unit\Requests;

use App\Http\Requests\CreateUserRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Validator;
use Tests\TestCase;

class CreateUserRequestTest extends TestCase
{
    use RefreshDatabase;

    private function rules(): array
    {
        return (new CreateUserRequest())->rules();
    }

    public function test_valid_payload_passes_validation(): void
    {
        $data = [
            'first_name' => 'Mike',
            'last_name'  => 'Tester',
            'name'       => 'mike',
            'email'      => 'mike@example.com',
            'password'   => 'secret1234',
            'password_confirmation' => 'secret1234',
        ];

        $v = Validator::make($data, $this->rules());
        $this->assertTrue($v->passes(), json_encode($v->errors()->all()));
    }

    public function test_unique_constraints_fail_on_existing_user(): void
    {
        User::factory()->create(['name' => 'mike', 'email' => 'mike@example.com']);
        $data = [
            'first_name' => 'Mike',
            'last_name'  => 'Tester',
            'name'       => 'mike',
            'email'      => 'mike@example.com',
            'password'   => 'secret1234',
            'password_confirmation' => 'secret1234',
        ];

        $v = Validator::make($data, $this->rules());
        $this->assertTrue($v->fails());
        $this->assertArrayHasKey('name', $v->errors()->toArray());
        $this->assertArrayHasKey('email', $v->errors()->toArray());
    }

    public function test_password_must_be_confirmed(): void
    {
        $data = [
            'first_name' => 'Mike',
            'last_name'  => 'Tester',
            'name'       => 'mike2',
            'email'      => 'mike2@example.com',
            'password'   => 'secret1234',
            'password_confirmation' => 'wrong',
        ];

        $v = Validator::make($data, $this->rules());
        $this->assertTrue($v->fails());
        $this->assertArrayHasKey('password', $v->errors()->toArray());
    }
}
