// ===== 初始化 =====
document.addEventListener('DOMContentLoaded', function() {
    initEditor();
    initToolbar();
    initFileHandler();
});

// ===== 编辑器初始化 =====
function initEditor() {
    const editor = document.getElementById('editor');
    const preview = document.getElementById('preview');

    // 配置 marked
    marked.setOptions({
        breaks: true,
        gfm: true
    });

    // 实时预览
    editor.addEventListener('input', function() {
        updatePreview();
    });

    // 初始渲染
    updatePreview();
}

// ===== 更新预览 =====
function updatePreview() {
    const editor = document.getElementById('editor');
    const preview = document.getElementById('preview');

    const markdown = editor.value;
    const html = marked.parse(markdown);

    preview.innerHTML = html;
}

// ===== 工具栏初始化 =====
function initToolbar() {
    // 打开文件
    document.getElementById('btn-open').addEventListener('click', function() {
        document.getElementById('file-input').click();
    });

    // 保存MD
    document.getElementById('btn-save').addEventListener('click', function() {
        saveMarkdown();
    });

    // 导出PDF
    document.getElementById('btn-export').addEventListener('click', function() {
        exportPDF();
    });

    // 打印预览
    document.getElementById('btn-print').addEventListener('click', function() {
        printPreview();
    });
}

// ===== 文件处理 =====
function initFileHandler() {
    const fileInput = document.getElementById('file-input');

    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('editor').value = e.target.result;
                updatePreview();
            };
            reader.readAsText(file);
        }
    });
}

// ===== 保存Markdown =====
function saveMarkdown() {
    const editor = document.getElementById('editor');
    const content = editor.value;

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'document.md';
    a.click();

    URL.revokeObjectURL(url);

    showNotification('文件已保存');
}

// ===== 导出PDF =====
function exportPDF() {
    const preview = document.getElementById('preview');
    
    showNotification('正在生成PDF...');
    
    const opt = {
        margin: 0,
        filename: 'document.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };

    html2pdf().set(opt).from(preview).save().then(() => {
        showNotification('PDF已下载');
    }).catch(err => {
        showNotification('PDF生成失败');
        console.error(err);
    });
}

// ===== 打印预览 =====
function printPreview() {
    window.print();
}

// ===== 通知提示 =====
function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #2ecc71;
        color: white;
        padding: 12px 24px;
        border-radius: 4px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        z-index: 1000;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 2000);
}

// ===== 快捷键支持 =====
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        saveMarkdown();
    }
    if (e.ctrlKey && e.key === 'p') {
        e.preventDefault();
        printPreview();
    }
    if (e.ctrlKey && e.key === 'o') {
        e.preventDefault();
        document.getElementById('file-input').click();
    }
});

// ===== 拖放支持 =====
document.addEventListener('dragover', function(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
});

document.addEventListener('drop', function(e) {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        const file = files[0];
        if (file.name.endsWith('.md') || file.name.endsWith('.txt')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('editor').value = e.target.result;
                updatePreview();
                showNotification('文件已加载: ' + file.name);
            };
            reader.readAsText(file);
        }
    }
});
