<?php

namespace App\Http\Middleware;

use App\Models\ActivityLog;
use Closure;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class LogAdminActivity
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        if (
            $request->user()?->isAdmin()
            && in_array($request->method(), ['POST', 'PUT', 'PATCH', 'DELETE'], true)
            && $response->getStatusCode() < 400
            && ! $request->session()->has('errors')
        ) {
            $subject = collect($request->route()?->parameters() ?? [])
                ->first(fn (mixed $parameter): bool => $parameter instanceof Model);

            ActivityLog::query()->create([
                'user_id' => $request->user()->id,
                'action' => $request->route()?->getName() ?? $request->method(),
                'subject_type' => $subject ? $subject::class : null,
                'subject_id' => $subject?->getKey(),
            ]);
        }

        return $response;
    }
}
