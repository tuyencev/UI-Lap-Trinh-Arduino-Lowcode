
Blockly.Arduino['declare_and_loop_delay_time'] = function(block) {

  Blockly.Arduino.definitions_['var_time'] = 'int8_t time_t[100] = {0};';
  Blockly.Arduino.definitions_['var_delay'] = 'uint16_t delay_t[100] = {0};';

  Blockly.Arduino.definitions_['var_previousMillis'] = 'unsigned long previousMillis = 0;';
  Blockly.Arduino.definitions_['var_interval'] = 'const unsigned long interval = 1;';

  Blockly.Arduino.definitions_['function_updateDelay'] = `
void capNhatDelay1ms() {
  unsigned long currentMillis = millis();
  if (currentMillis - previousMillis >= interval) {
    previousMillis = currentMillis;
    for (int i = 0; i < 100; i++) {
      if (time_t[i] == 1) delay_t[i]++;
      else delay_t[i] = 0;
    }
  }
}
`;
    if (!Blockly.Arduino.loops_) {
    Blockly.Arduino.loops_ = {};
  }
Blockly.Arduino.loops_['tao_timer'] =`
capNhatDelay1ms();\n`;
const nextBlock = block.getNextBlock();
  const nextCode = nextBlock ? Blockly.Arduino.blockToCode(nextBlock) : '';
  return nextCode;

};
Blockly.Arduino['get_delay_at_index'] = function(block) {
  const index = block.getFieldValue('INDEX');
  const op = block.getFieldValue('OP');
  const value = block.getFieldValue('VALUE');

  
  const code = `delay_t[${index}] ${op} ${value}`;
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};




