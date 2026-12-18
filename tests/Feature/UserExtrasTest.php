<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\Favorite;
use App\Models\Review;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class UserExtrasTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_add_and_remove_own_favorite_books(): void
    {
        $user = User::factory()->create();
        $book = $this->createEbook();
        $favorite = Favorite::create(['user_id' => $user->id, 'book_id' => $book->id]);

        $this->actingAs($user)
            ->post("/favorit/{$book->id}")
            ->assertRedirect();
        $this->assertSame(1, Favorite::query()->where('user_id', $user->id)->where('book_id', $book->id)->count());

        $this->delete("/favorit/{$book->id}")->assertRedirect();
        $this->assertDatabaseMissing('favorites', ['id' => $favorite->id]);
    }

    public function test_user_cannot_remove_another_users_favorite(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $book = $this->createEbook();
        $favorite = Favorite::create(['user_id' => $owner->id, 'book_id' => $book->id]);

        $this->actingAs($otherUser)->delete("/favorit/{$book->id}")->assertRedirect();
        $this->assertDatabaseHas('favorites', ['id' => $favorite->id, 'user_id' => $owner->id]);
    }

    public function test_user_review_is_validated_and_upserted_per_book(): void
    {
        $user = User::factory()->create();
        $book = $this->createEbook();

        $this->actingAs($user)
            ->post("/buku/{$book->id}/ulasan", ['rating' => 6, 'comment' => 'Terlalu tinggi'])
            ->assertSessionHasErrors('rating');

        $this->post("/buku/{$book->id}/ulasan", ['rating' => 4, 'comment' => 'Bermanfaat'])
            ->assertRedirect();
        $this->post("/buku/{$book->id}/ulasan", ['rating' => 5, 'comment' => 'Sangat menarik'])
            ->assertRedirect();

        $this->assertSame(1, Review::query()->where('user_id', $user->id)->where('book_id', $book->id)->count());
        $this->assertDatabaseHas('reviews', [
            'user_id' => $user->id,
            'book_id' => $book->id,
            'rating' => 5,
            'comment' => 'Sangat menarik',
        ]);
    }

    public function test_book_detail_exposes_only_the_current_users_favorite_and_review_state(): void
    {
        $user = User::factory()->create();
        $book = $this->createEbook();
        Favorite::create(['user_id' => $user->id, 'book_id' => $book->id]);
        Review::create(['user_id' => $user->id, 'book_id' => $book->id, 'rating' => 4, 'comment' => 'Bagus']);

        $this->actingAs($user)
            ->get("/buku/{$book->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('book.isFavorite', true)
                ->where('book.myReview.rating', 4)
                ->where('book.averageRating', 4));
    }

    public function test_users_cannot_favorite_or_review_legacy_physical_books(): void
    {
        $user = User::factory()->create();
        $book = Book::factory()->create(['type' => 'fisik']);

        $this->actingAs($user)
            ->post("/favorit/{$book->id}")
            ->assertNotFound();
        $this->post("/buku/{$book->id}/ulasan", ['rating' => 5])
            ->assertNotFound();

        $this->assertDatabaseMissing('favorites', [
            'user_id' => $user->id,
            'book_id' => $book->id,
        ]);
        $this->assertDatabaseMissing('reviews', [
            'user_id' => $user->id,
            'book_id' => $book->id,
        ]);
    }

    private function createEbook(): Book
    {
        return Book::factory()->create([
            'type' => 'ebook',
            'file_path' => 'ebooks/sample.pdf',
            'stock_total' => null,
            'stock_available' => null,
            'shelf_location' => null,
        ]);
    }
}
