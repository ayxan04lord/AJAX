$(document).ready(() => {

    const API_URL = "http://localhost:3000/users";

    // ── Server status check ──────────────────────────────────────────
    function checkServer() {
        $.ajax({
            url: API_URL,
            method: "GET",
            success: () => {
                $("#serverStatus")
                    .removeClass("offline")
                    .addClass("online")
                    .html('<i class="fa-solid fa-circle me-1"></i> Server aktiv');
            },
            error: () => {
                $("#serverStatus")
                    .removeClass("online")
                    .addClass("offline")
                    .html('<i class="fa-solid fa-circle me-1"></i> Server əlçatmaz');
            }
        });
    }

    checkServer();

    // ── Render user cards ────────────────────────────────────────────
    function renderUsers(data) {
        const $list = $("#userList");
        $list.empty();

        if (!data || data.length === 0) {
            $list.html(`
                <div class="empty-state">
                    <i class="fa-solid fa-inbox"></i>
                    <p>Heç bir məlumat tapılmadı</p>
                </div>
            `);
            return;
        }

        data.forEach((user, index) => {
            const card = `
                <div class="user-card" style="animation-delay: ${index * 0.07}s">
                    <div class="user-id">${user.id}</div>
                    <div class="user-info">
                        <div class="user-title">${user.title}</div>
                        <div class="user-views">
                            <i class="fa-solid fa-eye"></i>${user.views} baxış
                        </div>
                    </div>
                </div>
            `;
            $list.append(card);
        });
    }

    // ── Fetch Data ───────────────────────────────────────────────────
    $("#fetchBtn").on("click", function () {
        const $btn = $(this);
        $btn.prop("disabled", true)
            .html('<span class="spinner"></span>Yüklənir...');

        $.ajax({
            url: API_URL,
            method: "GET",
            success: (data) => {
                renderUsers(data);
                $btn.prop("disabled", false)
                    .html('<i class="fa-solid fa-cloud-arrow-down me-2"></i>Məlumatları Yüklə');
            },
            error: () => {
                showAlert("#userList", "Server ilə əlaqə qurulmadı. JSON server işləyirmi?", "error");
                $btn.prop("disabled", false)
                    .html('<i class="fa-solid fa-cloud-arrow-down me-2"></i>Məlumatları Yüklə');
            }
        });
    });

    // ── Send Data ────────────────────────────────────────────────────
    $("#sendBtn").on("click", function () {
        const title  = $("#titleInput").val().trim();
        const views  = $("#viewsInput").val().trim();

        if (!title || !views) {
            showAlert("#info", "Zəhmət olmasa bütün sahələri doldurun.", "error");
            return;
        }

        const $btn = $(this);
        $btn.prop("disabled", true)
            .html('<span class="spinner"></span>Göndərilir...');

        const newUser = {
            id: Date.now().toString(),
            title: title,
            views: views
        };

        $.ajax({
            url: API_URL,
            method: "POST",
            contentType: "application/json",
            data: JSON.stringify(newUser),
            success: () => {
                showAlert("#info", "İstifadəçi uğurla əlavə edildi!", "success");
                $("#titleInput").val("");
                $("#viewsInput").val("");
                $btn.prop("disabled", false)
                    .html('<i class="fa-solid fa-paper-plane me-2"></i>Göndər');
            },
            error: () => {
                showAlert("#info", "Xəta baş verdi. Server aktiv deyil.", "error");
                $btn.prop("disabled", false)
                    .html('<i class="fa-solid fa-paper-plane me-2"></i>Göndər');
            }
        });
    });

    // ── Alert Helper ─────────────────────────────────────────────────
    function showAlert(targetSelector, message, type) {
        const cls = type === "success" ? "alert-success-custom" : "alert-error-custom";
        const icon = type === "success"
            ? '<i class="fa-solid fa-circle-check me-2"></i>'
            : '<i class="fa-solid fa-circle-exclamation me-2"></i>';

        const html = `<div class="alert-custom ${cls}">${icon}${message}</div>`;
        const $target = $(targetSelector);

        if (targetSelector === "#info") {
            $target.html(html);
        } else {
            $target.prepend(html);
        }

        setTimeout(() => {
            $(targetSelector + " .alert-custom").fadeOut(300, function () {
                $(this).remove();
            });
        }, 3500);
    }

});
