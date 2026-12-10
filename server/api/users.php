<?php
/* ============================================================
 *  users.php: the accounts on the site (only Felipe)
 *
 *  GET    users.php          → everyone with an account, newest first,
 *                              with how many comments each one wrote
 *  DELETE users.php?id=7     → Felipe deletes an account (its comments,
 *                              dedications and uploads go with it:
 *                              ON DELETE CASCADE). He can't delete himself.
 *
 *  Passwords and session tokens are never sent, only what Felipe needs.
 * ============================================================ */
require __DIR__ . '/_db.php';

if (method() === 'GET') {
    only_felipe();
    send(query(
        'SELECT u.id, u.name, u.email, u.town, u.role, u.avatar, u.created_at, u.last_login_at,
                (SELECT COUNT(*) FROM comments c WHERE c.user_id = u.id) AS comment_count
           FROM users u
          ORDER BY u.created_at DESC, u.id DESC'
    )->fetchAll());
}

if (method() === 'DELETE') {
    $me = only_felipe();
    $id = id_param();
    if ($id === (int) $me['id']) fail("You can't delete your own account here.", 400);
    $gone = query("DELETE FROM users WHERE id = ? AND role <> 'felipe'", [$id])->rowCount();
    $gone ? send(['ok' => true]) : fail('Account not found', 404);
}

fail('Method not allowed', 405);
