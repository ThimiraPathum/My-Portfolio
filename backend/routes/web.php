<?php

use Illuminate\Support\Facades\Route;

// The site itself is a separate frontend. This only shows that the backend is up;
// every other unknown address is a real 404.
Route::get('/', fn () => 'Portfolio API');
