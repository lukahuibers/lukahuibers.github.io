const NOTE_LIST_ELEMENT = `<div class="notes-list-el">
        <h1></h1>
        <div></div>
    </div>`;

const GROUP_LIST_ELEMENT = `<div class="group" data-group-name="">
        <h1></h1>
    </div>`;


function noteAddToGroup(note, groupName) {
    const group = $('notes-list').find('.group[data-group-name=' + groupName + ']');
    note.detach().appendTo(group);
}


function addNote(title, content) {
    $(NOTE_LIST_ELEMENT).appendTo($('.notes-list'))
}


function addGroup(groupName) {
    const groupElement = $(GROUP_LIST_ELEMENT).appendTo($('.notes-list'));
    groupElement.attr('data-group-name', groupName).children('h1').text(groupName);
}