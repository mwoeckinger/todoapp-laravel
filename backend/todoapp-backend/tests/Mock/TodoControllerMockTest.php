<?php

namespace Mock;

use App\Models\Todo;
use App\Models\User;
use App\TodoRepository;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithoutMiddleware;
use Mockery;
use Tests\TestCase;

class TodoControllerMockTest extends TestCase
{
    use WithoutMiddleware; // schaltet u.a. CSRF für die Requests ab
    use RefreshDatabase;
    protected function tearDown(): void
    {
        Mockery::close(); // überprüft, dass alle Erwartungen erfüllt wurden
        parent::tearDown();
    }

    private function fakeUser(int $id = 1): User
    {
        //admin erstellen
        $u = User::factory()->make();
        $u->is_admin = true;
        $u->id = $id;
        return $u;
    }

    private function fakeTodo(array $overrides = []): Todo
    {
        $base = [
            'id'       => $overrides['id']       ?? 11,
            'user_id'  => $overrides['user_id']  ?? 1,
            'title'    => $overrides['title']    ?? 'Test Task',
            'done'     => $overrides['done']     ?? false,
            'priority' => $overrides['priority'] ?? 'medium',
            'due_date' => $overrides['due_date'] ?? now()->addDay(),
        ];
        return new Todo($base);
    }

    /** Test 1: GET /api/todos -> Repo wird gemockt, Controller liefert Resource (camelCase) */
    public function test_index_uses_repository_and_returns_resource_collection(): void
    {
        // 1) Auth-User „einloggen“ (keine DB)
        $user = $this->fakeUser(100);
        $this->actingAs($user, 'web');
        // 2) Repo mocken und in den Container injizieren
        $mock = Mockery::mock(TodoRepository::class);
        $this->app->instance(TodoRepository::class, $mock);

        // 3) Erwartete Rückgabe des Repos vorbereiten
        $todos = collect([
            $this->fakeTodo(['id' => 1, 'user_id' => 100, 'title' => 'A']),
            $this->fakeTodo(['id' => 2, 'user_id' => 100, 'title' => 'B']),
        ]);

        // 4) Erwartung: Controller ruft getUserTodos($user->id) genau einmal auf
        $mock->shouldReceive('getUserTodos')
            ->once()
            ->with($user->id)
            ->andReturn($todos);

        // 5) Request ausführen
        $resp = $this->getJson('/api/todos');

        // 6) Assertions: OK + camelCase-Form (Resource)
        $resp->assertOk()
            ->assertJsonFragment(['title' => 'A'])
            ->assertJsonFragment(['title' => 'B'])
            // Resource gibt user_id nicht aus
            ->assertJsonMissing(['user_id' => 100])
            ->assertJsonStructure([
                    ['id','title','dueDate','priority','done','createdAt','updatedAt']

            ]);
    }

    /** Test 2: POST /api/todos -> Repo.createTodo wird mit gemergten Daten (inkl. user_id & due_date) aufgerufen */
    public function test_store_calls_repository_with_merged_payload_and_returns_created_model(): void
    {
        // 1) Auth-User
        $user = $this->fakeUser(77);
        $this->actingAs($user, 'web');

        //user persistieren
        $user->save();
        // 2) Repo mocken
        $mock = Mockery::mock(TodoRepository::class);
        $this->app->instance(TodoRepository::class, $mock);

        // 3) Client-Payload
        $payload = [
            'title'    => 'New Task',
            'priority' => 'high',
            'dueDate'  => now()->addDays(2)->toISOString(),
        ];

        // 4) Was das Repo „erstellen“ soll
        $created = $this->fakeTodo([
            'id'       => 999,
            'user_id'  => $user->id,
            'title'    => 'New Task',
            'priority' => 'high',
            'due_date' => now()->addDays(2),
        ]);

        // 5) Erwartung an createTodo: Daten sind bereits von CreateTodoRequest gemappt & um user_id ergänzt
        $mock->shouldReceive('createTodo')
            ->once()
            ->with(Mockery::on(function ($data) use ($user) {
                return ($data['user_id'] === $user->id)
                    && ($data['title'] === 'New Task')
                    && ($data['priority'] === 'high')
                    && isset($data['due_date']); // wurde aus dueDate gemappt
            }))
            ->andReturn($created);

        // 6) Request ausführen
        $resp = $this->postJson('/api/todos', $payload);

        // 7) Assertions: 201 + rohes Model (snake_case), weil store() keine Resource nutzt
        $resp->assertCreated()
            ->assertJsonFragment([
                'title'    => 'New Task',
                'priority' => 'high',
                'user_id'  => 77,
            ])
            ->assertJsonStructure(['user_id','title','done','priority','due_date']);
    }
}
