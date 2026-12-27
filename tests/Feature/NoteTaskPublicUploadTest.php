<?php

namespace Tests\Feature;

use App\Models\Collaborator;
use App\Models\Note;
use App\Models\NoteApp;
use App\Models\NoteAttachment;
use App\Models\NoteGroup;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class NoteTaskPublicUploadTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_owner_and_collaborators_can_toggle_allow_public_upload(): void
    {
        $owner = User::factory()->create();
        $appCollab = User::factory()->create();
        $groupCollab = User::factory()->create();
        $noteCollab = User::factory()->create();
        $outsider = User::factory()->create();

        $app = NoteApp::create([
            'owner_id' => $owner->id,
            'name' => 'Mata Kuliah Pemrograman',
            'is_public' => true,
            'public_permission' => 'edit',
            'public_token' => 'mk-pemrograman',
        ]);

        $group = NoteGroup::create([
            'note_app_id' => $app->id,
            'name' => 'Pertemuan 1',
        ]);

        $note = Note::create([
            'note_group_id' => $group->id,
            'title' => 'Pengumpulan Tugas 1',
            'category' => 'regular',
            'allow_public_upload' => false,
        ]);

        Collaborator::create([
            'collaboratable_type' => NoteApp::class,
            'collaboratable_id' => $app->id,
            'user_id' => $appCollab->id,
            'invited_email' => $appCollab->email,
            'permission' => 'edit',
        ]);

        Collaborator::create([
            'collaboratable_type' => NoteGroup::class,
            'collaboratable_id' => $group->id,
            'user_id' => $groupCollab->id,
            'invited_email' => $groupCollab->email,
            'permission' => 'edit',
        ]);

        Collaborator::create([
            'collaboratable_type' => Note::class,
            'collaboratable_id' => $note->id,
            'user_id' => $noteCollab->id,
            'invited_email' => $noteCollab->email,
            'permission' => 'edit',
        ]);

        // 1. Owner can enable allow_public_upload
        $this->actingAs($owner, 'web')
            ->putJson("/notes/{$note->id}", ['allow_public_upload' => true])
            ->assertOk()
            ->assertJsonPath('note.allow_public_upload', true);
        $this->assertTrue($note->fresh()->allow_public_upload);

        // 2. App collaborator can disable allow_public_upload
        $this->actingAs($appCollab, 'web')
            ->putJson("/notes/{$note->id}", ['allow_public_upload' => false])
            ->assertOk()
            ->assertJsonPath('note.allow_public_upload', false);
        $this->assertFalse($note->fresh()->allow_public_upload);

        // 3. Group collaborator can enable allow_public_upload
        $this->actingAs($groupCollab, 'web')
            ->putJson("/notes/{$note->id}", ['allow_public_upload' => true])
            ->assertOk()
            ->assertJsonPath('note.allow_public_upload', true);

        // 4. Note collaborator can disable allow_public_upload
        $this->actingAs($noteCollab, 'web')
            ->putJson("/notes/{$note->id}", ['allow_public_upload' => false])
            ->assertOk()
            ->assertJsonPath('note.allow_public_upload', false);

        // 5. Public visitor (even on public_permission = edit) cannot toggle allow_public_upload
        $this->actingAs($outsider, 'web')
            ->putJson("/notes/{$note->id}", ['allow_public_upload' => true])
            ->assertStatus(403);
        $this->assertFalse($note->fresh()->allow_public_upload);
    }

    public function test_public_visitor_can_upload_attachments_without_note_edit_or_delete_access_on_read_only_public_note(): void
    {
        Storage::fake('public');

        $lecturer = User::factory()->create();
        $student = User::factory()->create();

        $app = NoteApp::create([
            'owner_id' => $lecturer->id,
            'name' => 'Kelas Basis Data',
            'is_public' => false,
        ]);

        $group = NoteGroup::create([
            'note_app_id' => $app->id,
            'name' => 'Tugas Mingguan',
        ]);

        $note = Note::create([
            'note_group_id' => $group->id,
            'title' => 'Tugas ERD',
            'category' => 'task',
            'is_public' => true,
            'public_permission' => 'read',
            'public_token' => 'tugas-erd-1',
            'allow_public_upload' => true,
        ]);

        // Student cannot edit note content in read-only mode
        $this->actingAs($student, 'web')
            ->putJson("/notes/{$note->id}", ['title' => 'Judul Diubah Mahasiswa'])
            ->assertStatus(403);
        $this->assertEquals('Tugas ERD', $note->fresh()->title);

        // Student CAN upload assignment file
        $file = UploadedFile::fake()->create('tugas_budi.pdf', 120, 'application/pdf');
        $uploadResponse = $this->actingAs($student, 'web')
            ->postJson("/notes/{$note->id}/attachments", [
                'files' => [$file],
            ]);

        $uploadResponse->assertOk()
            ->assertJson(['success' => true])
            ->assertJsonPath('attachments.0.uploaded_by', $student->id)
            ->assertJsonPath('attachments.0.uploader.name', $student->name);

        $this->assertDatabaseHas('note_attachments', [
            'note_id' => $note->id,
            'file_name' => 'tugas_budi.pdf',
            'uploaded_by' => $student->id,
        ]);

        $attachment = NoteAttachment::where('note_id', $note->id)->firstOrFail();

        // Student CANNOT delete uploaded attachment
        $this->actingAs($student, 'web')
            ->deleteJson("/notes/{$note->id}/attachments/{$attachment->id}")
            ->assertStatus(403);
        $this->assertDatabaseHas('note_attachments', ['id' => $attachment->id]);

        // Lecturer (owner) CAN delete attachment
        $this->actingAs($lecturer, 'web')
            ->deleteJson("/notes/{$note->id}/attachments/{$attachment->id}")
            ->assertOk();
        $this->assertDatabaseMissing('note_attachments', ['id' => $attachment->id]);
    }

    public function test_public_visitor_can_upload_when_parent_group_or_app_is_public_read_only(): void
    {
        Storage::fake('public');

        $lecturer = User::factory()->create();
        $student = User::factory()->create();

        $app = NoteApp::create([
            'owner_id' => $lecturer->id,
            'name' => 'Workspace Kuliah',
            'is_public' => true,
            'public_permission' => 'read',
            'public_token' => 'workspace-kuliah-ro',
        ]);

        $group = NoteGroup::create([
            'note_app_id' => $app->id,
            'name' => 'Pertemuan 2',
        ]);

        $noteTask = Note::create([
            'note_group_id' => $group->id,
            'title' => 'Upload Tugas 2',
            'category' => 'regular',
            'is_public' => false,
            'allow_public_upload' => true,
        ]);

        $noteRegular = Note::create([
            'note_group_id' => $group->id,
            'title' => 'Materi Kuliah 2',
            'category' => 'regular',
            'is_public' => false,
            'allow_public_upload' => false,
        ]);

        // Allowed on note with allow_public_upload = true
        $file1 = UploadedFile::fake()->create('jawaban_tugas2.pdf', 80, 'application/pdf');
        $this->actingAs($student, 'web')
            ->postJson("/notes/{$noteTask->id}/attachments", ['files' => [$file1]])
            ->assertOk();

        // Forbidden on regular read-only note with allow_public_upload = false
        $file2 = UploadedFile::fake()->create('spam.pdf', 80, 'application/pdf');
        $this->actingAs($student, 'web')
            ->postJson("/notes/{$noteRegular->id}/attachments", ['files' => [$file2]])
            ->assertStatus(403);
    }

    public function test_outsider_cannot_upload_when_note_group_and_app_are_all_private(): void
    {
        Storage::fake('public');

        $owner = User::factory()->create();
        $outsider = User::factory()->create();

        $app = NoteApp::create([
            'owner_id' => $owner->id,
            'name' => 'Workspace Privat',
            'is_public' => false,
        ]);

        $group = NoteGroup::create([
            'note_app_id' => $app->id,
            'name' => 'Folder Privat',
            'is_public' => false,
        ]);

        $note = Note::create([
            'note_group_id' => $group->id,
            'title' => 'Catatan Privat',
            'category' => 'regular',
            'is_public' => false,
            'allow_public_upload' => true,
        ]);

        $file = UploadedFile::fake()->create('unauthorized.pdf', 50, 'application/pdf');
        $this->actingAs($outsider, 'web')
            ->postJson("/notes/{$note->id}/attachments", ['files' => [$file]])
            ->assertStatus(403);
    }
}
