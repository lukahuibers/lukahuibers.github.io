$(document).ready(function(){
    

    $('.notes-list-el').on('click', selectNote);
    $('.notes-list-el:lt(1)').each(selectNote);

    /* ==================== */
    /*   Note list top bar  */
    /* ==================== */

    $('#collapse-button').on('click', function(){
        if ($('.left-container').hasClass('collapsed')) {
            $('.left-container').removeClass('collapsed');
            $(this).addClass('fa-chevron-left').removeClass('fa-chevron-right');
        } else {
            $('.left-container').addClass('collapsed');
            $(this).addClass('fa-chevron-right').removeClass('fa-chevron-left');
        }
    });

    $('#grid-button').on('click', function(){
        if ($(this).hasClass('fa-grip-vertical')) {
            $(this).removeClass('fa-grip-vertical').addClass('fa-list');
            $('.notes-list').addClass('grid');
        } else {
            $(this).addClass('fa-grip-vertical').removeClass('fa-list');
            $('.notes-list').removeClass('grid');
        }
    });

    /* ==================== */
    /*   Open note (right)  */
    /* ==================== */

    // Maximalise/minimise the opened note when click on icon
    $('#note-maximise').on('click', function(){
        const wrapper = $('.note-wrapper');
        if (wrapper.hasClass('maximised')) {
            wrapper.removeClass('maximised');
            $(this).removeClass('fa-compress').addClass('fa-expand');
        } else {
            wrapper.addClass('maximised');
            $(this).removeClass('fa-expand').addClass('fa-compress');
        }
    });

    // If the body of the note is scrollable, add a shadow to the bottombar if body is not scrolled fully down
    $('.note-body').on('scroll', function(){
        const childHeightSum = $('.note-title').outerHeight() + $('.note-text').outerHeight() - $(this).outerHeight();
        if (Math.abs(childHeightSum - $(this).scrollTop()) < 2.) {
            $('.note-bottombar').removeClass('shadow');
        } else {
            $('.note-bottombar').addClass('shadow');
        }
    });

    // Handle Arrows, Enter and Backspace inputs for text/checkbox lines
    $('.note-text > *').on('keydown', noteTextLineInput);

    // Handle title input (only because deleting the entire text puts a <br> tag in the element)
    $('.note-title').on('keydown', function(event){
        if (event.key === 'Enter' || event.keyCode === 13) {
            // Do not allow multiple lines in the title
            event.preventDefault();
            noteLineEditable($('.note-text').children()).focus();
        }
        else if (event.key === 'Backspace' || event.keyCode === 8) {
            if ($(this).text().length) return;
            event.preventDefault();
            $(this).empty();
        }
    // Making sure the max length is enforced
    }).on('input', function(e){
        const titleMaxLength = $(this).data('maxlength');
        if ($(this).text().length >= titleMaxLength) {
            e.preventDefault();
            const prevSelectionOffset = Math.max(0, Math.min(window.getSelection().anchorOffset-1, titleMaxLength-1));
            $(this).text($(this).data('prevtext'));
            setSelection(this, prevSelectionOffset);
        } else {
            $(this).data('prevtext', $(this).text());
        }
    });

    // Paste in a contenteditable text line
    $('.note-body *[contenteditable]').on('paste', function(event) {
        event.preventDefault();
        var text;
        if (event.clipboardData || event.originalEvent.clipboardData) {
            text = (event.originalEvent || event).clipboardData.getData('text/plain');
        } else if (window.clipboardData) {
            text = window.clipboardData.getData('Text');
        }
        if (document.queryCommandSupported('insertText')) {
            document.execCommand('insertText', false, text);
        } else {
            document.execCommand('paste', false, text);
        }
    });

    // Focus on the contexteditable child if click on checkbox line
    $('.note-checkbox-line').on('click', checkboxLineFocus);

    // Toggle the checkbox state of the currently selected line
    $('#checkbox-btn').on('click', function(event){
        if ($(this).hasClass('disabled')) return;
        var lineQuery = $(window.getSelection().anchorNode);
        lineQuery = lineQuery[0].nodeType === 3 ? lineQuery.parent() : lineQuery;
        if (lineQuery.hasClass('note-checkbox-text-line')) {
            lineQuery = lineQuery.parent();
        }
        if (lineQuery.hasClass('note-text-line') || lineQuery.hasClass('note-checkbox-line')) {
            const newLine = noteLineEditable(toggleCheckbox(lineQuery).focus());
            setSelection(newLine[0], newLine[0].innerText.length);
            event.preventDefault();
        }
    });

    // To keep track of the currently selected/focused line, update when selection changed
    $(document).on('selectionchange', noteLineSelection);

    // Handle checking a checkbox line
    $('.checkbox-square').on('click', noteLineClickCheckbox);

    // Indent (or remove indent) the currently selected/focused checkbox line
    $('#checkbox-indent').on('click', function(event){
        if ($(this).hasClass('disabled')) return;
        var lineQuery = selectedNoteLine;
        if (lineQuery.hasClass('note-checkbox-text-line')) {
            lineQuery = lineQuery.parent();
        }
        if (lineQuery.hasClass('note-checkbox-line')) {
            if (lineQuery.hasClass('indent')) {
                $('#checkbox-indent').removeClass('fa-outdent').addClass('fa-indent');
                lineQuery.removeClass('indent');
            } else {
                $('#checkbox-indent').removeClass('fa-indent').addClass('fa-outdent');
                lineQuery.addClass('indent');
            }
        }
    });

    // Close note
    var closingNote = false;
    $('#note-close').on('click', function(){
        if (closingNote) return;
        $('.note-wrapper').addClass('open-new-note');
        closingNote = true;
        setTimeout(function(){
            $('.note-wrapper').removeClass('open-new-note');
            $('.note-title').empty();
            $('.note-text').empty().append($(TEXT_LINE).on('keydown', noteTextLineInput));
            closingNote = false;
        }, 200);
    });

    // Open group menu
    $('#group-btn').on('click', function(event){
        if ($('.group-btn-menu').hasClass('open') && event.target.classList.contains('group-btn')) {
            $('.group-btn-menu').removeClass('open');
            event.preventDefault();
            return;
        }
        const groupMenu = $('.group-btn-menu');
        groupMenu.empty();
        $('.notes-list').children('.group').each(function(i, el){
            const groupName = el.dataset.groupName;
            console.log(groupName);
            const groupNameButton = $('<a>' + groupName + '</a>').appendTo(groupMenu);
        });
        $('.group-btn-menu').addClass('open');
        event.preventDefault();
    });
    $(document).on('click', function(event){
        if (!event.target.classList.contains('group-btn') && 
            !event.target.classList.contains('group-btn-menu')) {
                $('.group-btn-menu').removeClass('open');
                event.preventDefault();
                return;
            }
    });

    /* ==================== */
    /* Moving checkbox line */
    /* ==================== */
    
    $('.checkbox-move').on('mousedown', moveCheckbox);

    $(document).on('mousemove', function(e){
        if (!curCheckboxMoving) return;
        var topVal = Math.min(Math.max(e.clientY - curCheckboxMovingSize.height/2.0, clampNoteRect.top), clampNoteRect.bottom);
        if (tempCheckboxFillElement.prev().length && tempCheckboxFillElement.prev().offset().top > topVal) {
            tempCheckboxFillElement.insertBefore(tempCheckboxFillElement.prev());
            curCheckboxMoving.insertAfter(tempCheckboxFillElement);
        } else if (tempCheckboxFillElement.next().next().length) {
            const nextBounds = tempCheckboxFillElement.next().next()[0].getBoundingClientRect()
            if (nextBounds.top < topVal) {
                tempCheckboxFillElement.insertAfter(tempCheckboxFillElement.next().next());
                curCheckboxMoving.insertAfter(tempCheckboxFillElement);
            }
        }
        curCheckboxMoving.css('top', topVal);
    }).on('mouseup', function(e){
        if (curCheckboxMoving) {
            curCheckboxMoving.removeClass('moving').css({'top': 0, 'width': '100%'}).focus();
            curCheckboxMoving = null;
            tempCheckboxFillElement.remove();
            e.preventDefault();
        }
    });
});

function noteTextLineInput(event) {
    if (event.key === 'Enter' || event.keyCode === 13) {
        const substrStart = window.getSelection().focusOffset;
        const newLine = $(noteLineNewLine($(this))).insertAfter($(this)).focus().on('keydown', noteTextLineInput)
        if (noteLineIsCheckbox(newLine)) {
            newLine.on('click', checkboxLineFocus);
            newLine.children('.checkbox-move').on('mousedown', moveCheckbox);
            newLine.children('.checkbox-square').on('click', noteLineClickCheckbox);
            if ($(this).hasClass('indent')) {
                newLine.addClass('indent');
            }
        }
        const curText = noteLineEditable($(this)).text();
        noteLineEditable(newLine).text(curText.substring(substrStart));
        noteLineEditable($(this)).text(curText.substring(0, substrStart));
        setSelection(noteLineEditable(newLine)[0], 0);
        event.preventDefault();
    } 
    else if (event.key === 'Backspace' || event.keyCode === 8) {
        const sel = window.getSelection();
        if (sel.focusOffset != 0 || sel.anchorOffset > sel.focusOffset || $(this).prev().length == 0) return;
        const prev = noteLineEditable($(this).prev());
        const textLen = prev[0].innerText.length;
        prev.focus().text(prev.text() + noteLineEditable($(this)).text());
        setSelection(prev[0], textLen);
        $(this).remove();
        event.preventDefault();
    } 
    else if (event.key === 'ArrowDown' || event.keyCode === 40) {
        noteLineEditable($(this).next()).focus();
        event.preventDefault();
    } 
    else if (event.key === 'ArrowUp' || event.keyCode === 38) {
        const prev = noteLineEditable($(this).prev()).focus();
        if (prev.length == 0) return;
        event.preventDefault();
    }
    else if (event.key === 'ArrowLeft' || event.keyCode === 37) {
        if (window.getSelection().focusOffset != 0) return;
        const prev = noteLineEditable($(this).prev()).focus();
        if (prev.length == 0) return;
        setSelection(prev[0], prev[0].innerText.length);
        event.preventDefault();
    } 
    else if (event.key === 'ArrowRight' || event.keyCode === 39) {
        if (window.getSelection().focusOffset != noteLineEditable($(this)).text().length) return;
        const next = noteLineEditable($(this).next()).focus();
        if (next.length == 0) return;
        event.preventDefault();
    }
}

function noteLineIsTextLine(lineQuery) {
    return lineQuery.hasClass('note-text-line');
}

function noteLineIsCheckbox(lineQuery) {
    return lineQuery.hasClass('note-checkbox-line');
}

function noteLineEditable(lineQuery) {
    if (noteLineIsTextLine(lineQuery)) {
        return lineQuery;
    } 
    else if (noteLineIsCheckbox(lineQuery)) {
        return lineQuery.children('.note-checkbox-text-line');
    }
    return $();
}

const TEXT_LINE = '<p contenteditable="plaintext-only" class="note-text-line" data-placeholder="Text..."></p>';
const CHECKBOX_LINE = `<div class="note-checkbox-line">
        <i class="fa-solid fa-grip-lines checkbox-move"></i>
        <i class="fa-regular fa-square checkbox-square"></i>
        <p contenteditable="plaintext-only" class="note-checkbox-text-line" data-placeholder="Text..."></p>
    </div>`;

function noteLineNewLine(lineQuery) {
    if (noteLineIsTextLine(lineQuery)) return TEXT_LINE; 
    else if (noteLineIsCheckbox(lineQuery)) return CHECKBOX_LINE;
    return '';
}

function checkboxLineFocus(event) {
    event.preventDefault();
    if (event.target !== $(this)[0]) return;
    const textLine = $(this).children('.note-checkbox-text-line').focus()[0];
    if (textLine.innerText.length) setSelection(textLine, textLine.innerText.length);
}

function setSelection(node, offset) {
    const range = document.createRange()
    const selection = window.getSelection()
    if (node.childNodes.length) {
        range.setStart(node.childNodes[0], offset)
    } else {
        range.setStart(node, 0)
    }
    range.collapse(true)
    selection.removeAllRanges()
    selection.addRange(range)
}

var tempCheckboxFillElement
var curCheckboxMoving
var curCheckboxMovingSize
var clampNoteRect

function moveCheckbox(event) {
    if (curCheckboxMoving) return;
    curCheckboxMoving = $(this).parent();
    clampNoteRect = curCheckboxMoving.parent()[0].getBoundingClientRect();
    curCheckboxMovingSize = {
        width: curCheckboxMoving.outerWidth(), 
        height: curCheckboxMoving.children('.note-checkbox-text-line').outerHeight() + 6
    };
    var topVal = event.clientY - curCheckboxMovingSize.height/2.0;
    curCheckboxMoving.addClass('moving').css({'top': topVal, 'width': curCheckboxMovingSize.width});
    tempCheckboxFillElement = $('<div class="fill-element" style="height: ' + curCheckboxMovingSize.height + 'px"></div>')
        .insertBefore(curCheckboxMoving);
}

var selectedNoteLine = $();
var selectedNoteLineOffset = 0;

function noteLineSelection() {
    const sel = window.getSelection();
    var selectedNode = sel.anchorNode;
    selectedNode = selectedNode.nodeType === 3 ? selectedNode.parentElement : selectedNode;
    if (selectedNode.classList.contains('note-text-line')) {
        $('#checkbox-btn').addClass('fa-regular').removeClass('fa-solid disabled');
        $('#checkbox-indent').removeClass('fa-outdent').addClass('disabled fa-indent');
        selectedNoteLine = $(selectedNode);
        selectedNoteLineOffset = sel.anchorOffset;
    }
    else if (selectedNode.classList.contains('note-checkbox-text-line')) {
        $('#checkbox-btn').addClass('fa-solid').removeClass('fa-regular disabled');
        $('#checkbox-indent').removeClass('disabled');
        if (selectedNode.classList.contains('indent')) {
            $('#checkbox-indent').removeClass('fa-indent').addClass('fa-outdent');
        } else {
            $('#checkbox-indent').removeClass('fa-outdent').addClass('fa-indent');
        }
        selectedNoteLine = $(selectedNode);
        selectedNoteLineOffset = sel.anchorOffset;
    }
    else if (selectedNode.parentElement.classList.contains('note-buttons')) {
        if (selectedNoteLine.length) {
            selectedNoteLine.focus();
            if (selectedNoteLineOffset > 0) {
                setSelection(selectedNoteLine[0], selectedNoteLineOffset);
            }
        }
    }
    else {
        $('#checkbox-btn').addClass('fa-regular disabled').removeClass('fa-solid');
        $('#checkbox-indent').removeClass('fa-outdent').addClass('disabled fa-indent');
        selectedNoteLine = $();
    }
}

function toggleCheckbox(lineQuery) {
    if (curCheckboxMoving) return;
    const text = noteLineEditable(lineQuery).text();
    if (noteLineIsTextLine(lineQuery)) {
        const newLine = $(CHECKBOX_LINE).insertAfter(lineQuery).on('keydown', noteTextLineInput);
        noteLineEditable(newLine).text(text);
        newLine.on('click', checkboxLineFocus);
        newLine.children('.checkbox-move').on('mousedown', moveCheckbox);
        newLine.children('.checkbox-square').on('click', noteLineClickCheckbox);
        lineQuery.remove();
        return newLine;
    }
    else if (noteLineIsCheckbox(lineQuery)) {
        const newLine = $(TEXT_LINE).insertAfter(lineQuery).on('keydown', noteTextLineInput);
        noteLineEditable(newLine).text(text);
        lineQuery.remove();
        return newLine;
    }
}

function noteLineClickCheckbox() {
    if ($(this).hasClass('checked')) {
        $(this).addClass('fa-square').removeClass('checked fa-square-check');
    }
    else {
        $(this).addClass('checked fa-square-check').removeClass(' fa-square');
        var nextCheckbox = $(this).parent().next();
        while (nextCheckbox.hasClass('note-checkbox-line')) {
            nextCheckbox.children('.checkbox-square').addClass('checked fa-square-check').removeClass(' fa-square');
            nextCheckbox = nextCheckbox.next();
        }
    }
}

function openAlertWindow(title, text, btn1, btn2) {
    const alertWindow = $('alert-window');
    if (alertWindow.hasClass('open')) return;
    alertWindow.children('.alert-window-title').text(title);
    alertWindow.children('.alert-window-text').text(text);
    $('.alert-window-btn1').text(btn1);
    $('.alert-window-btn2').text(btn2);
    alertWindow.addClass('open');
}

function closeAlertWindow() {
    const alertWindow = $('alert-window');
    alertWindow.removeClass('open');
}

var selectedNote = $();

function selectNote() {
    if (selectedNote) {
        selectedNote.removeClass('selected');
    }
    selectedNote = $(this);
    selectedNote.addClass('selected');
    $('.note-title').text(selectedNote.children('h1').text());
}

