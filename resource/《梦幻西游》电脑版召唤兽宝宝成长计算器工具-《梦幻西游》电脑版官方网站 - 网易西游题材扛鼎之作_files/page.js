$(document).ready(function() {
    nie.use(['util.share','nie.util.share'],function(){
        var share1=nie.util.share({
            fat:$("#NIE-share"),
            type:1
        });
    });
     $(".tabcont .con .question tr:odd,.tabcont .con .answer tr:odd").addClass("oddtr");
    $(".tabcont .con .question tr:even,.tabcont .con .answer tr:even").addClass("eventr");

});
