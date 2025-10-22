

Blockly.Blocks['call_car_auto_function'] = {
  init: function () {
    this.appendDummyInput().appendField("Xe 2 điểm")
    .appendField("Start1").appendField(new Blockly.FieldNumber(2), "START1")
   .appendField("Stop1").appendField(new Blockly.FieldNumber(3), "STOP1")
    .appendField("Start2").appendField(new Blockly.FieldNumber(4), "START2")
   .appendField("Stop2").appendField(new Blockly.FieldNumber(5), "STOP2")
    .appendField("Motor_in2").appendField(new Blockly.FieldNumber(6), "THUAN")
   .appendField("Motor_in2").appendField(new Blockly.FieldNumber(7), "NGUOC");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(210);
      this.setTooltip("Xe về gốc -> ấn start1 -> chạy đến stop2 thì dừng -> ấn start2-> chạy về stop1");
  }
};
