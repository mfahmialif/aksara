<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PwaAndAuthRedirectTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_welcome_page_includes_pwa_manifest_and_meta_tags(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('<link rel="manifest" href="/manifest.webmanifest">', false);
        $response->assertSee('<meta name="theme-color" content="#FFDC58">', false);
        $response->assertSee('<meta name="apple-mobile-web-app-capable" content="yes">', false);
    }

    public function test_authenticated_user_opening_root_or_pwa_start_url_redirects_to_dashboard(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'web')
            ->get('/?source=pwa')
            ->assertRedirect(route('apps.index'));

        $this->actingAs($user, 'web')
            ->get('/')
            ->assertRedirect(route('apps.index'));
    }

    public function test_authenticated_user_with_stay_param_can_still_view_landing_page(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'web')
            ->get('/?stay=1')
            ->assertOk();
    }

    public function test_authenticated_user_visiting_google_redirect_is_sent_directly_to_dashboard(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'web')
            ->get(route('auth.google.redirect'))
            ->assertRedirect(route('apps.index'));
    }

    public function test_pwa_manifest_and_service_worker_files_are_valid(): void
    {
        $manifestPath = public_path('manifest.webmanifest');
        $swPath = public_path('sw.js');

        $this->assertFileExists($manifestPath);
        $this->assertFileExists($swPath);

        $manifest = json_decode(file_get_contents($manifestPath), true);
        $this->assertIsArray($manifest);
        $this->assertSame('/?source=pwa', $manifest['start_url']);
        $this->assertSame('standalone', $manifest['display']);
        $this->assertNotEmpty($manifest['icons']);
    }

    public function test_session_lifetime_is_configured_for_long_lived_persistence(): void
    {
        $this->assertGreaterThanOrEqual(525600, (int) config('session.lifetime'));
        $this->assertFalse((bool) config('session.expire_on_close'));
    }
}
