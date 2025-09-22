<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use PhpParser\Node\Expr\Cast\Bool_;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'first_name' => fake()->firstName(),
            'last_name' => fake()->lastName(),
            'is_admin' => fake()->boolean(),
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
        ];
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }

    public function admin(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_admin' => true,
        ]);
    }

    public function rootUser(): static
    {
        //für erste benutzung der app
        return $this->state(fn (array $attributes) => [
            'name'       => env('ADMIN_NAME', 'admin'),
            'first_name' => env('ADMIN_FIRST_NAME', 'Root'),
            'last_name'  => env('ADMIN_LAST_NAME', 'User'),
            'email'      => env('ADMIN_EMAIL', 'admin@example.com'),
            'is_admin'   => true,
            'password'   => bcrypt(env('ADMIN_PASSWORD', 'secret1234')),
        ]);
    }


}
