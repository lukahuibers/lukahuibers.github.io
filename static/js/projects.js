$(document).ready(function(){
    $('.button-more').on('click', function(){
        const parentRect = $(this).parent()
        const rectHeight = parentRect.outerHeight()
        $('<div style="position: relative; height:' + rectHeight + 'px"></div>').insertAfter(parentRect).append(
            parentRect.addClass('expanded').css('min-height', rectHeight)
        )
    });
    $('.button-close').on('click', function(){
        const parentRect = $(this).closest('.project')
        if (parentRect.hasClass('.expanded').length == 0) return
        const fillElement = parentRect.parent()
        if (fillElement.hasClass('.rect')) return
        parentRect.removeClass('expanded').css('min-height', '0').insertAfter(fillElement)
        fillElement.remove()
    });
});