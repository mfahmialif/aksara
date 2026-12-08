<?php

namespace Tests\Feature;

use App\Models\Note;
use App\Models\NoteApp;
use App\Models\NoteGroup;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class NoteAutoSaveBehaviorTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_store_note_json_persists_pin_state_and_caps_long_title(): void
    {
        $user = User::factory()->create();
        $app = NoteApp::create([
            'owner_id' => $user->id,
            'name' => 'Workspace Tes',
            'color_theme' => 'yellow',
            'public_token' => 'token-test-'.uniqid(),
        ]);

        $group = NoteGroup::create([
            'note_app_id' => $app->id,
            'name' => 'Topik Utama',
            'color' => '#FFDC58',
            'sort_order' => 1,
        ]);

        $longTitle = str_repeat('A', 300);

        $response = $this->actingAs($user, 'web')
            ->postJson("/groups/{$group->id}/notes", [
                'title' => $longTitle,
                'category' => 'regular',
                'is_pinned' => true,
                'content_json' => json_encode([
                    'type' => 'text',
                    'html' => '<p>Isi catatan tes</p>',
                    'checklist' => [],
                ]),
            ]);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('note.is_pinned', true)
            ->assertJsonPath('note.title', str_repeat('A', 255));

        $noteId = $response->json('note.id');
        $this->assertDatabaseHas('notes', [
            'id' => $noteId,
            'note_group_id' => $group->id,
            'is_pinned' => 1,
            'title' => str_repeat('A', 255),
        ]);
    }

    public function test_updated_note_appears_in_workspace_index_show_props(): void
    {
        $user = User::factory()->create();
        $app = NoteApp::create([
            'owner_id' => $user->id,
            'name' => 'Workspace Sinkron',
            'color_theme' => 'sky',
            'public_token' => 'token-test-'.uniqid(),
        ]);

        $group = NoteGroup::create([
            'note_app_id' => $app->id,
            'name' => 'Catatan',
            'color' => '#69D2E7',
            'sort_order' => 1,
        ]);

        $note = Note::create([
            'note_group_id' => $group->id,
            'title' => 'Judul Awal',
            'category' => 'regular',
            'content_json' => json_encode(['type' => 'text', 'html' => '<p>Awal</p>', 'checklist' => []]),
        ]);

        $updateResponse = $this->actingAs($user, 'web')
            ->putJson("/notes/{$note->id}", [
                'note_group_id' => $group->id,
                'title' => 'Judul Terbaru',
                'category' => 'regular',
                'content_json' => json_encode(['type' => 'text', 'html' => '<p>Konten Baru</p>', 'checklist' => []]),
            ]);

        $updateResponse->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('note.title', 'Judul Terbaru');

        $showResponse = $this->actingAs($user, 'web')
            ->get("/app/{$app->id}");

        $showResponse->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Member/NoteEditor', false)
                ->where('groups.0.notes.0.id', $note->id)
                ->where('groups.0.notes.0.title', 'Judul Terbaru')
            );
    }

    public function test_unauthorized_user_cannot_update_note_via_json(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();

        $app = NoteApp::create([
            'owner_id' => $owner->id,
            'name' => 'Workspace Privat',
            'color_theme' => 'yellow',
            'public_token' => 'token-test-'.uniqid(),
        ]);

        $group = NoteGroup::create([
            'note_app_id' => $app->id,
            'name' => 'Privat',
            'color' => '#FFDC58',
            'sort_order' => 1,
        ]);

        $note = Note::create([
            'note_group_id' => $group->id,
            'title' => 'Rahasia',
            'category' => 'regular',
            'content_json' => json_encode(['type' => 'text', 'html' => '<p>Rahasia</p>', 'checklist' => []]),
        ]);

        $this->actingAs($otherUser, 'web')
            ->putJson("/notes/{$note->id}", [
                'title' => 'Diubah Paksa',
            ])
            ->assertForbidden();
    }
}
