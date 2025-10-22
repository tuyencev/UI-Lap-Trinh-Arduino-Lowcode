Blockly.Blocks['led_on_delay'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("On_Off_Pin")
        .appendField(new Blockly.FieldNumber(13, 0, 53, 1), "PIN")
        .appendField("ON (ms)")
        .appendField(new Blockly.FieldNumber(500, 0, 10000), "ONTIME")
        .appendField("Off trong (ms)")
        .appendField(new Blockly.FieldNumber(500, 0, 10000), "OFFTIME");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("Nhấp nháy đèn sử dụng millis(), không dùng delay");
    this.setHelpUrl("");
  }
};
