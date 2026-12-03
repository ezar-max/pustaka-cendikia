<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $addUsername = ! Schema::hasColumn('users', 'username');
        $addNis = ! Schema::hasColumn('users', 'nis');
        $addRole = ! Schema::hasColumn('users', 'role');
        $addIsActive = ! Schema::hasColumn('users', 'is_active');

        if ($addUsername && ! Schema::hasColumn('users', 'name')) {
            throw new LogicException('Cannot upgrade users table: neither name nor username exists.');
        }

        if ($addUsername) {
            Schema::table('users', function (Blueprint $table): void {
                $table->renameColumn('name', 'username');
            });
        }

        Schema::table('users', function (Blueprint $table) use ($addNis, $addRole, $addIsActive): void {
            if ($addNis) {
                $table->string('nis')->nullable()->unique();
            }

            if ($addRole) {
                $table->string('role')->default('pengguna');
            }

            if ($addIsActive) {
                $table->boolean('is_active')->default(true);
            }
        });

        if ($addUsername) {
            $users = DB::table('users')->select('id', 'username')->orderBy('id')->get();
            $usedUsernames = [];

            foreach ($users as $user) {
                $baseUsername = trim((string) $user->username);
                $baseUsername = $baseUsername !== '' ? $baseUsername : "user-{$user->id}";
                $username = $baseUsername;
                $suffix = 1;

                while (isset($usedUsernames[strtolower($username)])) {
                    $username = "{$baseUsername}-{$user->id}-{$suffix}";
                    $suffix++;
                }

                $usedUsernames[strtolower($username)] = true;
                if ($username !== $user->username) {
                    DB::table('users')->where('id', $user->id)->update(['username' => $username]);
                }
            }

            Schema::table('users', function (Blueprint $table): void {
                $table->unique('username');
            });
        }

        if (Schema::hasColumn('users', 'name')) {
            Schema::table('users', function (Blueprint $table): void {
                $table->dropColumn('name');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (! Schema::hasColumn('users', 'username')) {
            return;
        }

        $hasLegacyName = Schema::hasColumn('users', 'name');

        Schema::table('users', function (Blueprint $table) use ($hasLegacyName): void {
            if (Schema::hasColumn('users', 'username')) {
                $table->dropUnique('users_username_unique');
            }

            if (Schema::hasColumn('users', 'nis')) {
                $table->dropUnique('users_nis_unique');
                $table->dropColumn('nis');
            }

            if (Schema::hasColumn('users', 'role')) {
                $table->dropColumn('role');
            }

            if (Schema::hasColumn('users', 'is_active')) {
                $table->dropColumn('is_active');
            }

            if ($hasLegacyName) {
                $table->dropColumn('username');
            } else {
                $table->renameColumn('username', 'name');
            }
        });
    }
};
