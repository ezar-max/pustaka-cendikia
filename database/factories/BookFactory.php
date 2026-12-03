<?php

namespace Database\Factories;

use App\Models\Book;
use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Book>
 */
class BookFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'category_id' => Category::factory(),
            'type' => 'fisik',
            'title' => fake()->unique()->sentence(3),
            'author' => fake()->name(),
            'publisher' => fake()->company(),
            'year' => fake()->numberBetween(1980, 2026),
            'isbn' => fake()->unique()->numerify('978##########'),
            'description' => fake()->paragraph(),
            'stock_total' => 5,
            'stock_available' => 5,
            'shelf_location' => fake()->bothify('A-##'),
            'is_active' => true,
        ];
    }
}
