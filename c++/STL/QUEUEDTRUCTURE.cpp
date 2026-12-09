

          //  QUEUE     //                           (FIFO)
          
 queue<int>q;
 q.push(1);  //{1}
 q.push(2);  //{1,2}
 q.push(3);   //{1,2,3}   
 
 q.back() += 5;        // add 5 in 3        
 cout<< q.back();     // print 8
 
   // Q is {1,2,8}
   
  cout<< q.front();      // print {1}    
	   
   cout<< q.pop(); 	     // print {2,8}    
	   
	   
	   
	   
	   
	   
	   	  