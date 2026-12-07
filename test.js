string standalone.pan_nsdl(String loan_id)
// OLD: string standalone.pan_nsdl(String loan_id,String pan_number,String full_name,String dob)
{
epochSeconds = (zoho.currenttime.toLong() / 1000).toLong();
loanapp = zoho.crm.getRecordById("Accounts",loan_id.toLong());
// OLD: loanapp = zoho.crm.getRecordById("Accounts",id);
pan_number = loanapp.get("Entity_PAN");
dob = ifnull(loanapp.get("Date_of_Birth"),"");
// OLD: dob = loanapp.get("Date_of_Birth");
info dob;
loantype = ifnull(loanapp.get("Loan_Product_Type"),"");
constitution = ifnull(loanapp.get("Constitution_Type"),"");
fullname = (ifnull(loanapp.get("Lead_First_Name"),"") + " " + ifnull(loanapp.get("Lead_Middle_Name"),"") + " " + ifnull(loanapp.get("Lead_Last_Name"),"")).trim().replaceAll(" +"," ");
// OLD: fullname = loanapp.get("Lead_First_Name") + " " + loanapp.get("Lead_Middle_Name") + " " + loanapp.get("Lead_Last_Name");
// NEW: company / firm PAN -> use the entity name, not the person's name
if(loantype.equalsIgnoreCase("Business Loan") && !constitution.equalsIgnoreCase("Sole Proprietor"))
{
	fullname = ifnull(loanapp.get("Entity_Name"),loanapp.get("Account_Name"));
}
header_data = Map();
// >>> keep your 4 header_data.put(...) lines here – NO CHANGE <<<

// NEW: set everything up front so nothing is undefined on failure
response_front = Map();
apifalied = "";
error_msg = "API Failed";
pan_status = "";
seeding_status = "";
name_match = "";
dob_match = "";
try 
{
	// NEW: NSDL needs DOB – don't call (and don't crash) without it
	if(dob == "")
	{
		apifalied = "apifailed";
		error_msg = "DOB missing - NSDL not called";
	}
	else
	{
		details = Map();
		details.put("vertical","cseltrad");
		details.put("sourceSystem","csellos");
		details.put("reference_id",loan_id + "_" + epochSeconds);
		// OLD: details.put("reference_id",epochSeconds.toString());
		innerMap = Map();
		innerMap.put("pan",pan_number);
		innerMap.put("name",fullname);
		innerMap.put("dob",dob.toDate("yyyy-MM-dd").toString("dd/MM/yyyy"));
		// OLD: innerMap.put("dob",dob.toString("DD/MM/YYYY"));
		details.put("data",innerMap);
		info details.toString();
		response_front = invokeurl
		[
			url :"https://lstgapig.chola.murugappa.com/kycalternateapi/1.0.0/api/kyc/cseltrad/csellos/nsdl_pan_verification"
			type :POST
			parameters:details.toString()
			headers:header_data
			content-type:"application/json"
		];
		info response_front;
		out_list = ifnull(response_front.get("response").get("data").get("data").get("outputData"),List());
		if(response_front.get("status").toString() == "200" && response_front.get("response").get("status") == true && out_list.size() > 0)
		// OLD: if(response_front.get("status") == "200")
		{
			out = out_list.get(0);
			pan_status = ifnull(out.get("pan_status"),"");
			seeding_status = ifnull(out.get("seeding_status"),"");
			name_match = ifnull(out.get("name"),"");
			dob_match = ifnull(out.get("dob"),"");
			info pan_status;
			info seeding_status;
			// NEW: PAN must be valid AND name + DOB must match
			if(pan_status != "E")
			{
				apifalied = "apifailed";
				error_msg = "PAN not valid in NSDL (pan_status=" + pan_status + ")";
			}
			else if(name_match != "Y" || dob_match != "Y")
			{
				apifalied = "apifailed";
				error_msg = "NSDL name/DOB mismatch (name=" + name_match + ", dob=" + dob_match + ")";
			}
		}
		else
		{
			apifalied = "apifailed";
			error_msg = "NSDL API Failed: " + ifnull(response_front.get("response").get("statusMsg"),"no response");
			// OLD: (no message – always "API Failed")
		}
	}
}
catch (e)
{
	// NEW: timeout / unexpected format -> failed, so BFSI auth still runs
	info "NSDL exception: " + e;
	apifalied = "apifailed";
	error_msg = "NSDL exception: " + e;
}
info error_msg;
aadhaarMatch = null;
// OLD: aadhaarMatch = "";
oldAddr = {"buildingName":"","city":"","country":"","locality":"","pinCode":"","state":"","streetName":""};
// OLD: oldAddr = "";
aadlink = false;
gender = "";
if(seeding_status == "Y")
{
	aadlink = true;
}
// Same keys as Signzy (CSEL_PANPROFILE_RESPONSE_TRANS)
responce_body = {"api_name":"PAN_API","result":{"aadhaarLinked":aadlink,"aadhaarMatch":aadhaarMatch,"aadhaarMatchInfo":"","address":oldAddr,"dob":dob,"emailId":null,"firstName":loanapp.get("Lead_First_Name"),"gender":gender,"isDirector":false,"isSalaried":null,"isSoleProp":false,"issueDate":null,"lastName":ifnull(loanapp.get("Lead_Last_Name"),""),"middleName":ifnull(loanapp.get("Lead_Middle_Name"),""),"mobileNo":"","name":fullname,"pan":pan_number,"profileMatch":List(),"status":if(pan_status == "E","Active",pan_status)}};
// OLD: ... "profileMatch":"","status":pan_status}};
execution_status = "executed";
if(apifalied == "apifailed")
{
	execution_status = "failed";
	responce_body = {"error":error_msg};
	// OLD: responce_body = {"error":"API Failed"};
}
resultMap = {"data":{"result":responce_body.get("result"),"nsdl":response_front,"execution_path":{{"request":{},"api_name":"PAN_API","time_taken":7765,"response":{"response_headers":{},"response_body":responce_body.toString(),"response_time":1796210976256,"status":200}}},"statusCode":102,"execution_status":execution_status}};
return resultMap;
}