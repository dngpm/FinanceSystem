// Please see documentation at https://learn.microsoft.com/aspnet/core/client-side/bundling-and-minification
// for details on configuring this project to bundle and minify static web assets.

// Write your JavaScript code.

// ───────────────────────────────────────────────────────────────
// Ô nhập lãi suất theo % (input có data-percent-input)
// Chỉ nhận chữ số và 1 dấu phẩy (,). Ví dụ: 8 hoặc 8,5.
// ───────────────────────────────────────────────────────────────
(function () {
    function sanitize(text) {
        var out = "";
        var seenComma = false;
        for (var i = 0; i < text.length; i++) {
            var ch = text[i];
            if (ch >= "0" && ch <= "9") {
                out += ch;
            } else if (ch === "," && !seenComma) {
                out += ch;
                seenComma = true;
            }
        }
        return out;
    }

    // Giá trị server render có thể dùng dấu chấm (8.5 hoặc 0.10): đổi sang dấu phẩy, bỏ số 0 thừa
    function normalizeInitial(value) {
        var v = (value || "").trim();
        if (v.indexOf(".") !== -1 && v.indexOf(",") === -1) {
            v = v.replace(".", ",");
        }
        if (v.indexOf(",") !== -1) {
            v = v.replace(/0+$/, "").replace(/,$/, "");
        }
        return sanitize(v);
    }

    function attach(input) {
        input.value = normalizeInitial(input.value);
        input.setAttribute("inputmode", "decimal");
        input.setAttribute("autocomplete", "off");

        // Chặn ngay khi gõ: ký tự không hợp lệ không hiện ra
        input.addEventListener("beforeinput", function (e) {
            if (e.inputType && e.inputType.indexOf("delete") === 0) return;
            if (e.inputType === "insertFromPaste" || e.inputType === "insertFromDrop") return; // xử lý ở input
            var data = e.data;
            if (data === null || data === undefined) return;
            if (!/^[0-9,]+$/.test(data)) {
                e.preventDefault();
                return;
            }
            // Không cho có quá 1 dấu phẩy sau khi chèn
            var next = this.value.substring(0, this.selectionStart) + data + this.value.substring(this.selectionEnd);
            if ((next.match(/,/g) || []).length > 1) {
                e.preventDefault();
            }
        });

        // Dán nội dung có ký tự lạ (ví dụ 8.5) thì bỏ qua cả lần dán, tránh biến 8.5 thành 85
        input.addEventListener("paste", function (e) {
            var text = (e.clipboardData || window.clipboardData).getData("text");
            if (!/^[0-9,]*$/.test(text)) {
                e.preventDefault();
            }
        });

        // Lưới an toàn cuối cùng (kéo thả, autofill, bàn phím ảo...)
        input.addEventListener("input", function () {
            var cleaned = sanitize(this.value);
            if (cleaned !== this.value) {
                var pos = this.selectionStart - (this.value.length - cleaned.length);
                this.value = cleaned;
                this.setSelectionRange(Math.max(pos, 0), Math.max(pos, 0));
            }
        });

        // Rời ô: ",5" -> "0,5" và "8," -> "8"
        input.addEventListener("blur", function () {
            var v = this.value;
            if (v.charAt(0) === ",") v = "0" + v;
            if (v.charAt(v.length - 1) === ",") v = v.slice(0, -1);
            this.value = v;
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        document.querySelectorAll("[data-percent-input]").forEach(attach);
    });
})();
